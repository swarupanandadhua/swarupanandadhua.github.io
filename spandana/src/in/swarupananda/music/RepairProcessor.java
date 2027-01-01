package in.swarupananda.music;

import android.content.*;
import android.media.*;
import android.net.Uri;
import android.provider.DocumentsContract;
import java.io.*;
import java.util.*;
import com.arthenica.ffmpegkit.*;

/** Local copy-first audio recovery. Never re-encodes. No silent format change. */
final class RepairProcessor {
    static final class Item {
        final Uri uri;final String name;final SongStore.Song song;
        Item(Uri u,String n,SongStore.Song s){uri=u;name=n;song=s;}
    }
    static final class Prepared {
        final Item item;final File original,output,sidecar;final String extension,report;final boolean overwriteAllowed;
        Prepared(Item i,File src,File out,File tag,String ext,String r,boolean allow){item=i;original=src;output=out;sidecar=tag;extension=ext;report=r;overwriteAllowed=allow;}
        void cleanup(){original.delete();output.delete();if(sidecar!=null)sidecar.delete();}
        String base(){int dot=item.name.lastIndexOf('.');String s=(dot>0?item.name.substring(0,dot):item.name).replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]","_").trim();return (s.isEmpty()?"Audio":s)+" - repaired";}
    }
    static final class Result {
        final ArrayList<Prepared> ready=new ArrayList<>();final ArrayList<String> reports=new ArrayList<>();final File dir;
        Result(File d){dir=d;}
        void cleanup(){for(Prepared p:ready)p.cleanup();ready.clear();dir.delete();}
    }
    final Context context;final TagTransactions tags;
    RepairProcessor(Context c){context=c;tags=new TagTransactions(c);}
    private static volatile String nativeFailure;
    static void ff(String... args)throws IOException{
        if(nativeFailure!=null)throw new IOException("FFmpeg native engine unavailable: "+nativeFailure);
        ArrayList<String> command=new ArrayList<>(Arrays.asList("-hide_banner","-loglevel","error","-nostdin","-y","-protocol_whitelist","file,pipe,crypto,data"));
        command.addAll(Arrays.asList(args));
        FFmpegSession result;try{result=FFmpegKit.executeWithArguments(command.toArray(new String[0]));}catch(LinkageError failure){
            Throwable root=failure;for(int n=0;n<4&&root.getCause()!=null;n++)root=root.getCause();
            nativeFailure=PlatformAudioValidator.detail(root);throw new IOException("FFmpeg native engine unavailable: "+nativeFailure,failure);
        }
        if(!ReturnCode.isSuccess(result.getReturnCode())){
            String msg=result.getOutput();if(msg==null)msg="";msg=msg.trim();if(msg.length()>500)msg=msg.substring(msg.length()-500);
            throw new IOException("Offline media validation failed"+(msg.isEmpty()?"":": "+msg));
        }
    }
    static void decode(File file)throws IOException {
        // Platform decoder is independent of JNI; require full PCM EOS.
        // If the device lacks a codec, try strict offline FFmpeg validation.
        IOException platform;
        try{PlatformAudioValidator.decode(file);return;}catch(IOException e){platform=e;}
        try{ff("-xerror","-err_detect","explode","-i",file.getAbsolutePath(),"-map","0:a","-f","null","-");}
        catch(IOException e){throw new IOException("Android decoder: "+platform.getMessage()+"; "+e.getMessage(),e);}
    }
    static String streamHash(File file,File tmp)throws Exception{
        ff("-i",file.getAbsolutePath(),"-map","0:a:0","-c","copy","-f","streamhash","-hash","sha256",tmp.getAbsolutePath());
        String value=new String(java.nio.file.Files.readAllBytes(tmp.toPath()),java.nio.charset.StandardCharsets.UTF_8).trim();
        if(!value.matches("(?s).*SHA256=[a-fA-F0-9]{64}.*"))throw new IOException("Compressed packet identity could not be verified");
        return value;
    }
    static void audioOnly(File file)throws Exception{
        MediaExtractor ex=new MediaExtractor();boolean audio=false;
        try {ex.setDataSource(file.getAbsolutePath());for(int i=0;i<ex.getTrackCount();i++){
            String mime=ex.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
            if(mime==null)continue;if(mime.startsWith("audio/"))audio=true;
            else if(mime.startsWith("video/"))throw new IOException("Video track detected. Audio-only repair does not change video containers.");
        }}finally{ex.release();}
        if(!audio)throw new IOException("Could not validate recovered audio track");
    }
    Result prepareBatch(List<Item> inputs,java.util.function.Consumer<String> progress)throws IOException {
        File dir=new File(context.getCacheDir(),"repair-"+UUID.randomUUID());if(!dir.mkdirs())throw new IOException("Cannot create repair workspace");
        Result result=new Result(dir);int k=0;
        for(Item i:inputs){if(Thread.currentThread().isInterrupted()){result.cleanup();throw new InterruptedIOException("Repair interrupted");}
            progress.accept("Checking "+(++k)+" / "+inputs.size()+"…");
            try{Prepared p=prepare(i,dir);if(p==null)result.reports.add("No repair needed: "+i.name);else{result.ready.add(p);result.reports.add("Ready: "+i.name+" — "+p.report);}}
            catch(Exception|LinkageError e){result.reports.add("Not repaired: "+i.name+" — "+(e.getMessage()==null?e.getClass().getSimpleName():e.getMessage())+". Original kept.");}
        }
        return result;
    }
    Prepared prepare(Item i,File dir)throws Exception{
        File input=File.createTempFile("original-",".bin",dir),output=null,side=null,hashA=null,hashB=null;boolean keep=false;
        try{
            tags.saveOriginal(i.uri,input);if(input.length()<10)throw new IOException("File too short");
            long prefix=AudioIntegrity.prefix(input).bytes;
            boolean mismatchMp4=AudioIntegrity.isMp4(input,prefix);
            if(mismatchMp4){
                output=File.createTempFile("repaired-",".m4a",dir);if(prefix>0)side=File.createTempFile("metadata-",".id3",dir);
                AudioIntegrity.stripInjectedId3(input,output,side);audioOnly(output);decode(output);
                if(!Arrays.equals(TagWriter.digestRange(input,prefix,input.length()),TagTransactions.hashFile(output)))throw new IOException("Recovered container byte verification failed");
                if(prefix==0&&i.name.toLowerCase(Locale.ROOT).endsWith(".m4a"))return null;
                String description=(prefix>0?"Removed "+prefix+"-byte misplaced ID3 prefix; original AAC container unchanged":"Audio is MP4/M4A, not MP3; corrected file type without re-encoding");
                if(side!=null)description+="; misplaced ID3 exported separately (all fields/artwork retained, no invalid tag conversion)";
                keep=true;return new Prepared(i,input,output,side,"m4a",description+"; full audio decode passed",false);
            }
            // Don't try to decode unrelated files: require a bounded run of
            // MPEG Layer III frames before attempting audio recovery.
            if(!AudioIntegrity.findMp3Run(input,prefix))throw new IOException("Unrecognized or unsupported audio structure; no safe lossless repair");
            // An actual continuous MPEG stream that fully decodes needs no repair.
            boolean originalValid=false,sourceDecode=false;
            try{decode(input);sourceDecode=true;}catch(Exception ignored){}
            if(sourceDecode)try{AudioIntegrity.validateMp3(input);originalValid=true;}catch(Exception ignored){}
            if(originalValid){
                if(i.name.toLowerCase(Locale.ROOT).endsWith(".mp3"))return null;
                output=File.createTempFile("repaired-",".mp3",dir);
                AudioIntegrity.copyRange(input,output,0,input.length());
                if(!Arrays.equals(TagTransactions.hashFile(input),TagTransactions.hashFile(output)))throw new IOException("Recovered MP3 bytes differ");
                keep=true;return new Prepared(i,input,output,null,"mp3","Corrected MP3 file type, all original bytes unchanged; full audio decode passed",false);
            }
            // Don't let FFmpeg rename arbitrary unrelated formats MP3. Demuxer
            // must identify a genuine MPEG stream, validated via original frame
            // prefix or a continuous run after a small corrupt leading region.
            output=File.createTempFile("repaired-",".mp3",dir);hashA=File.createTempFile("packets-before-",".txt",dir);hashB=File.createTempFile("packets-after-",".txt",dir);
            String before=streamHash(input,hashA);
            ff("-i",input.getAbsolutePath(),"-map","0:a:0","-map","0:v?","-map_metadata","0","-map_chapters","0","-c","copy","-id3v2_version","3","-f","mp3",output.getAbsolutePath());
            AudioIntegrity.validateMp3(output);decode(output);String after=streamHash(output,hashB);
            if(!before.equals(after))throw new IOException("Recovered compressed packets differ; no verified lossless repair");
            if(prefix>0){side=File.createTempFile("metadata-",".id3",dir);AudioIntegrity.copyRange(input,side,0,prefix);}
            keep=true;return new Prepared(i,input,output,side,"mp3",
                (originalValid?"Format corrected":"Recovered readable MPEG frames; damaged source may contain unrecoverable gaps")+
                "; stream copy packet hash matched and output fully decoded"+(side!=null?"; original ID3 exported separately":""),
                sourceDecode&&side==null&&i.song!=null&&i.name.toLowerCase(Locale.ROOT).endsWith(".mp3"));
        }finally{if(hashA!=null)hashA.delete();if(hashB!=null)hashB.delete();if(!keep){input.delete();if(output!=null)output.delete();if(side!=null)side.delete();}}
    }
    String saveCopy(Prepared p,Uri directory)throws Exception{
        Uri parent=DocumentsContract.buildDocumentUriUsingTree(directory,DocumentsContract.getTreeDocumentId(directory));
        // A create-document request creates a fresh file; unique suffix protects
        // even unusual providers from confusing it with an existing name.
        String stem=p.base()+" "+UUID.randomUUID().toString().substring(0,6);
        String mime=p.extension.equals("m4a")?"audio/mp4":"audio/mpeg";
        Uri audio=DocumentsContract.createDocument(context.getContentResolver(),parent,mime,stem+"."+p.extension);
        if(audio==null||audio.equals(p.item.uri))throw new IOException("Provider did not create a separate document");
        try{tags.write(audio,p.output);}catch(Exception error){try{DocumentsContract.deleteDocument(context.getContentResolver(),audio);}catch(Exception ignored){}throw error;}
        if(p.sidecar!=null){
            Uri raw=null;
            try{raw=DocumentsContract.createDocument(context.getContentResolver(),parent,"application/octet-stream",stem+".recovered.id3");if(raw==null||raw.equals(p.item.uri)||raw.equals(audio))throw new IOException("Separate metadata document not created");tags.write(raw,p.sidecar);}
            catch(Exception error){if(raw!=null&&!raw.equals(audio)&&!raw.equals(p.item.uri))try{DocumentsContract.deleteDocument(context.getContentResolver(),raw);}catch(Exception ignored){}return stem+"."+p.extension+" (audio saved; ID3 sidecar failed — original retained)";}
        }
        return stem+"."+p.extension+(p.sidecar!=null?" + .recovered.id3":"");
    }
}
