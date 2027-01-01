package in.swarupananda.music;

import android.media.*;
import java.io.*;
import java.nio.ByteBuffer;
import java.util.concurrent.TimeUnit;

/** Decode all selected audio tracks into discarded PCM. No file mutation.
 * MediaExtractor plus MediaCodec is independent of optional FFmpegKit JNI.
 * Require nonempty input/output, EOS, bounded stalls and PCM duration coverage.
 */
final class PlatformAudioValidator {
    static final long STALL_NS=TimeUnit.SECONDS.toNanos(15),FILE_NS=TimeUnit.MINUTES.toNanos(5);
    static void decode(File file)throws IOException {
        MediaExtractor ex=new MediaExtractor();
        try{
            ex.setDataSource(file.getAbsolutePath());int count=0;
            for(int i=0;i<ex.getTrackCount();i++){
                MediaFormat fmt=ex.getTrackFormat(i);String mime=fmt.getString(MediaFormat.KEY_MIME);
                if(mime!=null&&mime.startsWith("audio/")){decodeTrack(file,i,fmt);count++;}
            }
            if(count==0)throw new IOException("Android extractor found no audio track");
        }catch(IOException e){throw e;}catch(RuntimeException|LinkageError e){throw new IOException("Android audio extraction: "+detail(e),e);}
        finally{ex.release();}
    }
    static String detail(Throwable e){String t=e.getClass().getSimpleName(),m=e.getMessage();if(m!=null&&!m.trim().isEmpty()){m=m.replaceAll("[\\r\\n]+"," ");if(m.length()>220)m=m.substring(0,220);t+=": "+m;}return t;}
    static void decodeTrack(File file,int track,MediaFormat fmt)throws IOException {
        MediaExtractor ex=new MediaExtractor();MediaCodec codec=null;boolean started=false;
        try {
            ex.setDataSource(file.getAbsolutePath());ex.selectTrack(track);
            String mime=fmt.getString(MediaFormat.KEY_MIME);
            codec=MediaCodec.createDecoderByType(mime);codec.configure(fmt,null,null,0);codec.start();started=true;
            MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();boolean inputEos=false,outputEos=false;
            long inputs=0,emptyInputs=0,pcmBytes=0,pcmUs=0,firstInput=Long.MIN_VALUE,lastInput=Long.MIN_VALUE,firstOutput=-1,lastOutput=-1,shift=0;
            int rate=getInt(fmt,MediaFormat.KEY_SAMPLE_RATE,0),channels=getInt(fmt,MediaFormat.KEY_CHANNEL_COUNT,0),bytesPerSample=2;
            long begin=System.nanoTime(),progress=begin;
            while(!outputEos){
                if(Thread.currentThread().isInterrupted())throw new InterruptedIOException("Audio validation interrupted");
                long now=System.nanoTime();if(now-begin>FILE_NS)throw new IOException("Android full decode exceeded five minutes");if(now-progress>STALL_NS)throw new IOException("Android decoder stalled before end of stream");
                if(!inputEos){
                    int at=codec.dequeueInputBuffer(10000);
                    if(at>=0){
                        ByteBuffer in=codec.getInputBuffer(at);if(in==null)throw new IOException("Missing decoder input buffer");in.clear();
                        long stamp=ex.getSampleTime();int size=ex.readSampleData(in,0);
                        if(size<0){codec.queueInputBuffer(at,0,0,lastInput==Long.MIN_VALUE?0:Math.max(0,lastInput+shift),MediaCodec.BUFFER_FLAG_END_OF_STREAM);inputEos=true;}
                        else{
                            if(size>in.capacity())throw new IOException("Invalid audio sample size "+size+" > input buffer "+in.capacity());
                            if(size==0){if(++emptyInputs>64)throw new IOException("Too many empty audio samples");}
                            // A container edit list may start at negative PTS;
                            // shift only the codec timeline, not the file bytes.
                            if(firstInput==Long.MIN_VALUE){firstInput=stamp;shift=Math.max(0,-stamp);}
                            if(stamp+shift<0)throw new IOException("Audio sample timestamp before timeline start: "+stamp);
                            if((ex.getSampleFlags()&MediaExtractor.SAMPLE_FLAG_ENCRYPTED)!=0)throw new IOException("Encrypted audio cannot be validated");
                            lastInput=Math.max(lastInput,stamp);
                            codec.queueInputBuffer(at,0,size,stamp+shift,0);if(size>0)inputs++;ex.advance();
                        }
                        progress=System.nanoTime();
                    }
                }
                int at=codec.dequeueOutputBuffer(info,10000);
                if(at==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
                    MediaFormat out=codec.getOutputFormat();rate=getInt(out,MediaFormat.KEY_SAMPLE_RATE,rate);channels=getInt(out,MediaFormat.KEY_CHANNEL_COUNT,channels);
                    int encoding=getInt(out,MediaFormat.KEY_PCM_ENCODING,AudioFormat.ENCODING_PCM_16BIT);
                    if(encoding==AudioFormat.ENCODING_PCM_FLOAT||encoding==AudioFormat.ENCODING_PCM_32BIT)bytesPerSample=4;
                    else if(encoding==AudioFormat.ENCODING_PCM_24BIT_PACKED)bytesPerSample=3;
                    else if(encoding==AudioFormat.ENCODING_PCM_8BIT)bytesPerSample=1;
                    else if(encoding==AudioFormat.ENCODING_PCM_16BIT)bytesPerSample=2;
                    else throw new IOException("Unsupported decoder PCM encoding "+encoding);
                    progress=System.nanoTime();
                }else if(at>=0){
                    if(info.size>0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
                        ByteBuffer pcm=codec.getOutputBuffer(at);if(pcm==null||info.offset<0||info.size>pcm.capacity()-info.offset||rate<=0||channels<=0)throw new IOException("Invalid decoded PCM buffer");
                        long frameBytes=(long)channels*bytesPerSample;if(info.size%frameBytes!=0)throw new IOException("Incomplete decoded PCM frame");
                        pcmBytes+=info.size;pcmUs+=(info.size/frameBytes)*1000000L/rate;
                        if(firstOutput<0)firstOutput=info.presentationTimeUs;lastOutput=Math.max(lastOutput,info.presentationTimeUs);
                    }
                    outputEos=(info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0;codec.releaseOutputBuffer(at,false);progress=System.nanoTime();
                }
            }
            if(!inputEos||inputs==0||pcmBytes==0||pcmUs<=0)throw new IOException("Decoder did not produce a complete nonempty audio stream");
            if(emptyInputs>Math.max(4,inputs/100))throw new IOException("Too many empty samples for complete validation: "+emptyInputs+" / "+inputs);
            long duration=getLong(fmt,MediaFormat.KEY_DURATION,0),span=Math.max(0,lastInput-firstInput);
            checkCoverage(duration,span,pcmUs,Math.max(0,lastOutput-firstOutput));
        }catch(IOException e){throw e;}catch(RuntimeException|LinkageError e){throw new IOException("Android full decoder: "+detail(e),e);}
        finally{if(codec!=null){if(started)try{codec.stop();}catch(Exception ignored){}try{codec.release();}catch(Exception ignored){}}ex.release();}
    }
    static int getInt(MediaFormat f,String key,int def){try{return f.containsKey(key)?f.getInteger(key):def;}catch(Exception e){return def;}}
    static long getLong(MediaFormat f,String key,long def){try{return f.containsKey(key)?f.getLong(key):def;}catch(Exception e){return def;}}
    static void checkCoverage(long duration,long inputSpan,long pcmUs,long outputSpan)throws IOException {
        long expected=Math.max(duration,inputSpan);
        // Gapless trim/encoder delay and approximate VBR durations can differ
        // slightly; larger missing portions are rejected rather than accepted.
        long tolerance=Math.max(500000L,Math.min(2000000L,expected/50));
        if(expected>0&&(pcmUs<expected-tolerance||outputSpan+1000000L<expected-tolerance))
            throw new IOException("Incomplete audio decode (PCM "+pcmUs/1000000.0+" s, expected "+expected/1000000.0+" s)");
    }
}
