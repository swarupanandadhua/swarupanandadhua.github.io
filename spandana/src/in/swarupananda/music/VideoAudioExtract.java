package in.swarupananda.music;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.media.MediaMetadataRetriever;
import java.io.*;
import java.util.Arrays;
import java.util.function.Consumer;

/** The source is only read; a validated independent MP3 is staged before asking for a new document. */
final class VideoAudioExtract {
    static final class Prepared {
        final Uri source;final String name;final File output;
        Prepared(Uri source,String name,File output){this.source=source;this.name=name;this.output=output;}
        void cleanup(){output.delete();}
    }
    static boolean local(Uri uri){
        if(uri==null||!"content".equals(uri.getScheme()))return false;
        String authority=uri.getAuthority();
        return MediaStore.AUTHORITY.equals(authority)||"com.android.externalstorage.documents".equals(authority)||"com.android.providers.downloads.documents".equals(authority)||"com.android.providers.media.documents".equals(authority);
    }
    static String suggestedName(String name){return AudioCommand.extractedName(name);}
    static Prepared prepare(Context c,Uri source,String title,int bitrate,Consumer<String> stage)throws Exception{
        return prepareMedia(c,source,title,bitrate,true,stage);
    }
    static Prepared prepareMedia(Context c,Uri source,String title,int bitrate,boolean video,Consumer<String> stage)throws Exception{
        if(!local(source))throw new IOException("Choose a locally stored media file from this device.");
        File input=null,output=null;boolean ready=false;
        try{
            input=File.createTempFile("video-extract-src-",".bin",c.getCacheDir());
            output=File.createTempFile("video-extract-mp3-",".mp3",c.getCacheDir());
            stage.accept("Reading local media…");new TagTransactions(c).saveOriginal(source,input);
            if(input.length()==0)throw new IOException("Media file is empty or unreadable");
            stage.accept(video?"Extracting first audio track as MP3…":"Converting M4A to MP3…");
            new AudioProcessor(c).execute(video?AudioCommand.extractVideo(input,output,bitrate):AudioCommand.convertM4a(input,output,bitrate));
            stage.accept("Verifying MP3 structure and full audio decode…");
            TagWriter.validateAudio(output);RepairProcessor.audioOnly(output);RepairProcessor.decode(output);
            MediaMetadataRetriever m=new MediaMetadataRetriever();
            try{m.setDataSource(output.getAbsolutePath());String d=m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);if(d==null||Long.parseLong(d)<=0)throw new IOException("The extracted audio has no valid duration");}
            finally{m.release();}
            ready=true;return new Prepared(source,AudioCommand.batchName(title,video),output);
        }finally{if(input!=null)input.delete();if(output!=null&&!ready)output.delete();}
    }
    static Prepared restore(Context c,String source,String name,String path){
        try{
            if(source==null||name==null||path==null)return null;Uri uri=Uri.parse(source);
            File file=new File(path).getCanonicalFile(),cache=c.getCacheDir().getCanonicalFile();
            String base=file.getName();
            if(!local(uri)||!cache.equals(file.getParentFile())||!base.startsWith("video-extract-mp3-")||!base.endsWith(".mp3")||!file.isFile()||file.length()<=0||
                !name.endsWith("-audio.mp3")||name.indexOf('/')>=0||name.indexOf((char)92)>=0||name.length()>140)return null;
            return new Prepared(uri,name,file);
        }catch(Exception e){return null;}
    }
    static boolean sameSource(Context c,Uri source,Uri dest){
        if(source.equals(dest))return true;
        if(Build.VERSION.SDK_INT>=29)try{
            Uri s=MediaStore.AUTHORITY.equals(source.getAuthority())?source:MediaStore.getMediaUri(c,source);
            Uri d=MediaStore.AUTHORITY.equals(dest.getAuthority())?dest:MediaStore.getMediaUri(c,dest);
            return s!=null&&d!=null&&s.equals(d);
        }catch(Exception ignored){}
        return false;
    }
    static void save(Context c,Prepared prepared,Uri destination)throws Exception{
        if(!local(destination)||sameSource(c,prepared.source,destination))throw new IOException("Choose a new, separate MP3 document on this device.");
        // ACTION_CREATE_DOCUMENT promises a new file. Refuse any nonempty or unverified destination.
        boolean empty=false;
        try(Cursor cursor=c.getContentResolver().query(destination,new String[]{OpenableColumns.SIZE},null,null,null)){
            if(cursor!=null&&cursor.moveToFirst()&&!cursor.isNull(0))empty=cursor.getLong(0)==0;
        }
        if(!empty)throw new IOException("The selected output is not a confirmed new empty document; nothing overwritten.");
        boolean complete=false;
        try{
            // Verify again because an Activity may have been recreated while the picker was open.
            TagWriter.validateAudio(prepared.output);RepairProcessor.audioOnly(prepared.output);RepairProcessor.decode(prepared.output);
            new TagTransactions(c).write(destination,prepared.output);complete=true;
        }
        finally{if(!complete)try{DocumentsContract.deleteDocument(c.getContentResolver(),destination);}catch(Exception ignored){}}
    }
    private VideoAudioExtract(){}
}
