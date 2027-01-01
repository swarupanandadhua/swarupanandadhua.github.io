package in.swarupananda.music;

import android.app.*;
import android.content.*;
import android.media.*;
import android.net.Uri;
import android.os.Build;
import android.widget.*;
import java.io.*;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.util.*;

/** Keyframe-aligned local stream copy using Android MediaMuxer. No FFmpeg or encoding. */
final class QuickVideoTrim {
    final MainActivity a;final Uri source;final String name;final long durationUs;File pending;String pendingReport;
    QuickVideoTrim(MainActivity a,Uri source,String name,long ms){this.a=a;this.source=source;this.name=name;durationUs=ms*1000L;}
    void open(){
        LinearLayout fields=a.column();a.pad(fields,15,8,15,8);fields.addView(a.text("Lossless MP4 copy. Start moves to a preceding video keyframe; end moves to a following keyframe (or the end). The actual boundaries will be shown before saving. Input codecs must support the Android MP4 muxer.",13,MainActivity.MUTED,false));
        EditText start=new EditText(a);start.setSingleLine();start.setHint("Start seconds");start.setInputType(android.text.InputType.TYPE_CLASS_NUMBER|android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);start.setText("0");fields.addView(start);
        EditText end=new EditText(a);end.setSingleLine();end.setHint("End seconds");end.setInputType(android.text.InputType.TYPE_CLASS_NUMBER|android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);end.setText(String.format(Locale.US,"%.3f",durationUs/1000000.0));fields.addView(end);
        AlertDialog dlg=new AlertDialog.Builder(a).setTitle("Quick video trim • "+name).setView(fields).setNegativeButton("Cancel",null).setPositiveButton("Prepare copy",null).create();
        dlg.setOnShowListener(v->dlg.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(w->{
            long from,to;try{from=TrimIntegrity.parseSeconds(start.getText().toString());to=TrimIntegrity.parseSeconds(end.getText().toString());if(from<0||to<=from||to>durationUs+1000||from>=durationUs)throw new IllegalArgumentException();}
            catch(Exception e){end.setError("Enter start < end within the video's duration");return;}
            dlg.dismiss();prepare(from,Math.min(to,durationUs));
        }));dlg.show();
    }
    static String seconds(long us){return String.format(Locale.US,"%.3f s",us/1000000.0);}
    static final class Track {final int input,output;final String mime;long count,bytes,lastPts=Long.MIN_VALUE;byte[] digest;Track(int i,int o,String m){input=i;output=o;mime=m;}}
    void prepare(long requestedStart,long requestedEnd){
        a.setBusy(true,"Preparing lossless video clip…");
        new Thread(()->{File result=null;try{
            result=File.createTempFile("quick-trim-",".mp4",a.getCacheDir());String report=remux(result,requestedStart,requestedEnd);
            final File done=result;result=null;a.runOnUiThread(()->confirm(done,report));
        }catch(Exception|LinkageError|OutOfMemoryError e){if(result!=null)result.delete();a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Video unchanged",Collections.singletonList("Quick trim failed: "+PlatformAudioValidator.detail(e)));});}},"video-quick-trim").start();
    }
    MediaExtractor openSource()throws IOException{MediaExtractor ex=new MediaExtractor();try{ex.setDataSource(a,source,null);return ex;}catch(IOException|RuntimeException e){ex.release();throw e;}}
    static String mime(MediaFormat format){String m=format.getString(MediaFormat.KEY_MIME);return m==null?"":m;}
    static boolean sync(MediaExtractor ex){return (ex.getSampleFlags()&MediaExtractor.SAMPLE_FLAG_SYNC)!=0;}
    String remux(File output,long requestedStart,long requestedEnd)throws Exception{
        int video=-1;long start,end;int orientation=0;List<Integer> selected=new ArrayList<>();List<MediaFormat> formats=new ArrayList<>();
        MediaExtractor probe=openSource();try{
            for(int n=0;n<probe.getTrackCount();n++){
                MediaFormat f=probe.getTrackFormat(n);String m=mime(f);
                if(m.startsWith("video/")){if(video>=0)throw new IOException("Multiple video tracks are not supported by this quick trim");video=n;orientation=PlatformAudioValidator.getInt(f,MediaFormat.KEY_ROTATION,0);selected.add(n);formats.add(f);}
                else if(m.startsWith("audio/")){selected.add(n);formats.add(f);}
            }
            if(video<0)throw new IOException("Source has no readable video track");if(orientation!=0&&orientation!=90&&orientation!=180&&orientation!=270)orientation=0;
            if(orientation==0){MediaMetadataRetriever metadata=new MediaMetadataRetriever();try{metadata.setDataSource(a,source);String value=metadata.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);if(value!=null){int rotation=Integer.parseInt(value);if(rotation==90||rotation==180||rotation==270)orientation=rotation;}}catch(Exception ignored){}finally{metadata.release();}}
            probe.selectTrack(video);probe.seekTo(requestedStart,MediaExtractor.SEEK_TO_PREVIOUS_SYNC);start=probe.getSampleTime();
            if(start<0||!sync(probe))throw new IOException("No preceding video keyframe available");
            if(requestedEnd>=durationUs-1000)end=durationUs;
            else{probe.seekTo(requestedEnd,MediaExtractor.SEEK_TO_NEXT_SYNC);long next=probe.getSampleTime();end=TrimIntegrity.nextBoundary(requestedEnd,durationUs,next,sync(probe));}
            if(!TrimIntegrity.validRange(start,end,durationUs))throw new IOException("No nonempty keyframe-aligned clip for this range");
        }finally{probe.release();}
        MediaMuxer mux=null;boolean started=false;List<Track> tracks=new ArrayList<>();
        try{
            mux=new MediaMuxer(output.getAbsolutePath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);mux.setOrientationHint(orientation);
            for(int n=0;n<selected.size();n++){MediaFormat f=formats.get(n);int out=mux.addTrack(f);tracks.add(new Track(selected.get(n),out,mime(f)));}
            mux.start();started=true;
            for(Track t:tracks)copy(t,mux,start,end);
            // All selected audio/video tracks must preserve actual packet content.
            mux.stop();started=false;
        }catch(RuntimeException ex){throw new IOException("Device MP4 muxer declined this container or codec: "+PlatformAudioValidator.detail(ex),ex);}
        finally{if(mux!=null){if(started)try{mux.stop();}catch(Exception ignored){}try{mux.release();}catch(Exception ignored){}}}
        verify(output,tracks);
        long videoLast=0;for(Track t:tracks)if(t.mime.startsWith("video/"))videoLast=t.lastPts;
        return "Requested: "+seconds(requestedStart)+" to "+seconds(requestedEnd)+"\nActual keyframe cut: "+seconds(start)+" to "+seconds(end)+"\nLast copied video sample: "+seconds(videoLast)+"\nAll "+tracks.size()+" audio/video tracks and compressed packet bytes verified; no re-encoding. Other timed metadata and subtitles are not copied. Original unchanged.";
    }
    static long bufferLimit(){return Math.max(1024*1024,Math.min(48*1024*1024,Runtime.getRuntime().maxMemory()/8));}
    static ByteBuffer ensure(ByteBuffer b,MediaExtractor ex)throws IOException{
        long expected=Build.VERSION.SDK_INT>=28?ex.getSampleSize():bufferLimit();if(expected<0)throw new EOFException("Missing sample");
        if(expected>bufferLimit())throw new IOException("Encoded sample exceeds safe memory size");
        int capacity=(int)Math.max(1024*1024,expected);
        if(b==null||b.capacity()<capacity)b=ByteBuffer.allocateDirect(capacity);b.clear();return b;
    }
    void copy(Track track,MediaMuxer mux,long start,long end)throws Exception{
        MediaExtractor ex=openSource();ByteBuffer buffer=null;MessageDigest hash=MessageDigest.getInstance("SHA-256");
        try{ex.selectTrack(track.input);ex.seekTo(start,MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
            while(ex.getSampleTrackIndex()>=0){if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
                long pts=ex.getSampleTime();if(pts>=end){if(track.mime.startsWith("video/")&&!sync(ex)&&end<durationUs)throw new IOException("Video frames cross the chosen keyframe boundary; quick trim refused");break;}if(pts<start){if(!ex.advance())break;continue;}
                int flags=ex.getSampleFlags();if((flags&MediaExtractor.SAMPLE_FLAG_ENCRYPTED)!=0||(flags&MediaExtractor.SAMPLE_FLAG_PARTIAL_FRAME)!=0)throw new IOException("Encrypted or partial samples cannot be copied safely");
                if(track.count==0&&track.mime.startsWith("video/")&&!sync(ex))throw new IOException("Trim did not begin at a keyframe");
                buffer=ensure(buffer,ex);int size=ex.readSampleData(buffer,0);if(size<=0||size>buffer.capacity())throw new IOException("Invalid sample size in source");
                TrimIntegrity.hashPacket(hash,buffer,size);MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();info.set(0,size,pts-start,(flags&MediaExtractor.SAMPLE_FLAG_SYNC)!=0?MediaCodec.BUFFER_FLAG_KEY_FRAME:0);
                buffer.position(0);buffer.limit(size);mux.writeSampleData(track.output,buffer,info);track.count++;track.bytes+=size;track.lastPts=Math.max(track.lastPts,pts);
                if(!ex.advance())break;
            }
        }finally{ex.release();}
        if(track.count==0)throw new IOException("No samples in selected "+track.mime+" track");track.digest=hash.digest();
    }
    static void verify(File output,List<Track> tracks)throws Exception{
        if(output.length()==0)throw new IOException("Empty video output");
        MediaExtractor ex=new MediaExtractor();try{
            ex.setDataSource(output.getAbsolutePath());if(ex.getTrackCount()!=tracks.size())throw new IOException("Output track count differs");
            for(Track t:tracks){
                MediaExtractor check=new MediaExtractor();ByteBuffer b=null;MessageDigest hash=MessageDigest.getInstance("SHA-256");long count=0,bytes=0;
                try{check.setDataSource(output.getAbsolutePath());if(!mime(check.getTrackFormat(t.output)).equals(t.mime))throw new IOException("Output codec differs");check.selectTrack(t.output);
                    while(check.getSampleTrackIndex()>=0){if(count==0&&t.mime.startsWith("video/")&&!sync(check))throw new IOException("Output does not start at a keyframe");
                        b=ensure(b,check);int n=check.readSampleData(b,0);if(n<=0||n>b.capacity())throw new IOException("Invalid output packet");TrimIntegrity.hashPacket(hash,b,n);count++;bytes+=n;if(!check.advance())break;
                    }
                }finally{check.release();}
                if(count!=t.count||bytes!=t.bytes||!Arrays.equals(hash.digest(),t.digest))throw new IOException("Compressed packet verification failed for "+t.mime);
            }
        }finally{ex.release();}
    }
    void confirm(File result,String report){
        a.setBusy(false,"");if(a.isFinishing()||a.isDestroyed()){result.delete();return;}
        AlertDialog dlg=new AlertDialog.Builder(a).setTitle("Trim copy ready").setMessage(report).setNegativeButton("Discard",(d,n)->result.delete()).setPositiveButton("Save copy",(d,n)->pick(result,report)).create();dlg.setOnCancelListener(d->result.delete());dlg.show();
    }
    void pick(File file,String report){
        pending=file;pendingReport=report;String stem=name.lastIndexOf('.')>0?name.substring(0,name.lastIndexOf('.')):name;
        Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("video/mp4").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,stem+"-trimmed-"+System.currentTimeMillis()+".mp4").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try{a.pendingVideoTrim=this;a.startActivityForResult(save,MainActivity.VIDEO_SAVE);}catch(Exception e){a.pendingVideoTrim=null;pending=null;file.delete();a.showReport("Video not saved",Collections.singletonList("Destination picker unavailable"));}
    }
    void saveResult(int result,Intent data){
        File file=pending;pending=null;if(file==null)return;if(result!=Activity.RESULT_OK||data==null||data.getData()==null){file.delete();return;}Uri dest=data.getData();if(dest.equals(source)){file.delete();a.showReport("Video unchanged",Collections.singletonList("Choose a different destination."));return;}
        a.setBusy(true,"Saving verified video copy…");new Thread(()->{String status;try{new TagTransactions(a).write(dest,file);status="Trimmed video saved; stored bytes verified.\n"+pendingReport;}catch(Exception e){status="Save could not be verified: "+e.getMessage()+". Original unchanged.";}finally{file.delete();}
            final String report=status;a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Video trim",Collections.singletonList(report));});},"video-trim-save").start();
    }
}
