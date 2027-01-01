package in.swarupananda.music;
import android.content.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.*;
import java.util.*;
import java.security.MessageDigest;
import org.json.*;

final class TagTransactions {
    final Context context;final ContentResolver resolver;final File recovery;
    TagTransactions(Context c){context=c;resolver=c.getContentResolver();recovery=new File(c.getFilesDir(),"tag-recovery");recovery.mkdirs();}
    static void copy(InputStream in,OutputStream out)throws IOException{byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)out.write(b,0,n);}
    static byte[] hash(InputStream in)throws Exception{MessageDigest md=MessageDigest.getInstance("SHA-256");byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)md.update(b,0,n);return md.digest();}
    byte[] hashUri(Uri uri)throws Exception{try(InputStream in=resolver.openInputStream(uri)){if(in==null)throw new IOException("Unable to read file");return hash(in);}}
    static byte[] hashFile(File f)throws Exception{try(InputStream in=new FileInputStream(f)){return hash(in);}}
    void saveOriginal(Uri uri,File f)throws Exception{try(InputStream in=resolver.openInputStream(uri);FileOutputStream out=new FileOutputStream(f)){if(in==null)throw new IOException("Unable to read file");copy(in,out);out.flush();out.getFD().sync();}}
    void write(Uri uri,File file)throws Exception{
        // Explicit truncate only after an intact local backup and validation.
        try(InputStream in=new FileInputStream(file)){
            ParcelFileDescriptor fd=resolver.openFileDescriptor(uri,"rwt");
            if(fd==null)throw new IOException("Storage provider refused write access");
            try(FileOutputStream out=new ParcelFileDescriptor.AutoCloseOutputStream(fd)){copy(in,out);out.flush();try{out.getFD().sync();}catch(IOException ignored){}}
        }
        if(!Arrays.equals(hashFile(file),hashUri(uri)))throw new IOException("Write verification failed");
        try{resolver.notifyChange(uri,null);}catch(Exception ignored){}
    }
    void edit(SongStore.Song song,Map<String,String> changes,boolean filenameTitle)throws Exception{
        Uri uri=Uri.parse(song.id);String token=UUID.randomUUID().toString();File backup=new File(recovery,token+".mp3"),pending=new File(recovery,token+".json"),out=new File(context.getCacheDir(),token+".mp3");
        boolean retained=false,writeStarted=false;
        try{
            saveOriginal(uri,backup);
            Map<String,String> fields=new LinkedHashMap<>(changes);
            if(filenameTitle){String t=song.name;int dot=t.lastIndexOf('.');fields.put("title",dot>0?t.substring(0,dot):t);}
            // Structure and full decode must both succeed before an original
            // is ever opened for write. A mislabeled AAC container is refused
            // by the strict MPEG check, before decode or ID3 mutation.
            boolean lyricsOnly=fields.size()==1&&fields.containsKey("lyrics");
            boolean m4a=lyricsOnly&&song.name.toLowerCase(Locale.ROOT).endsWith(".m4a")&&AudioIntegrity.isMp4(backup,0);
            if(m4a){M4aLyricWriter.inspect(backup);RepairProcessor.decode(backup);M4aLyricWriter.rewrite(backup,out,fields.get("lyrics"));RepairProcessor.decode(out);}
            else{AudioIntegrity.validateMp3(backup);RepairProcessor.decode(backup);TagWriter.rewrite(backup,out,fields);RepairProcessor.decode(out);}
            if(!Arrays.equals(hashFile(backup),hashUri(uri)))throw new IOException("File changed during editing; no changes made");
            JSONObject record=new JSONObject();record.put("uri",song.id);record.put("name",song.name);
            try(FileOutputStream marker=new FileOutputStream(pending)){marker.write(record.toString().getBytes("UTF-8"));marker.flush();marker.getFD().sync();}
            PlaybackSnapshot.beginWrite(song.id,backup);writeStarted=true;write(uri,out);
        }catch(Exception failure){
            if(writeStarted){
                try{if(!Arrays.equals(hashFile(backup),hashUri(uri)))write(uri,backup);}
                catch(Exception rollback){retained=true;throw new IOException("Write failed; original backup retained. Use Restore interrupted edits.",failure);}
            }
            throw failure;
        }finally{if(writeStarted)PlaybackSnapshot.finishWrite(song.id,backup);out.delete();if(!retained){pending.delete();backup.delete();}}
    }
    void replaceOriginal(SongStore.Song song,File original,File output)throws Exception{
        Uri uri=Uri.parse(song.id);
        if(!Arrays.equals(hashFile(original),hashUri(uri)))throw new IOException("Original changed during processing; not overwritten");
        String token=UUID.randomUUID().toString();File backup=new File(recovery,token+".mp3"),pending=new File(recovery,token+".json");boolean retained=false,writeStarted=false;
        try{
            try(InputStream in=new FileInputStream(original);FileOutputStream dest=new FileOutputStream(backup)){copy(in,dest);dest.flush();dest.getFD().sync();}
            JSONObject record=new JSONObject();record.put("uri",song.id);record.put("name",song.name);
            try(FileOutputStream marker=new FileOutputStream(pending)){marker.write(record.toString().getBytes("UTF-8"));marker.flush();marker.getFD().sync();}
            PlaybackSnapshot.beginWrite(song.id,backup);writeStarted=true;write(uri,output);
        }catch(Exception failure){
            if(writeStarted){
                try{if(!Arrays.equals(hashFile(backup),hashUri(uri)))write(uri,backup);}
                catch(Exception rollback){retained=true;throw new IOException("Write failed; original backup retained. Use Restore edits.",failure);}
            }
            throw failure;
        }finally{if(writeStarted)PlaybackSnapshot.finishWrite(song.id,backup);if(!retained){pending.delete();backup.delete();}}
    }
    List<Uri> pendingUris(){ArrayList<Uri> result=new ArrayList<>();File[] files=recovery.listFiles();if(files!=null)for(File marker:files)if(marker.getName().endsWith(".json"))try{JSONObject record=new JSONObject(new String(java.nio.file.Files.readAllBytes(marker.toPath()),"UTF-8"));result.add(Uri.parse(record.getString("uri")));}catch(Exception ignored){}return result;}
    int pendingCount(){File[] f=recovery.listFiles();if(f==null)return 0;int n=0;for(File x:f)if(x.getName().endsWith(".json"))n++;return n;}
    List<String> restore() {
        ArrayList<String> messages=new ArrayList<>();File[] files=recovery.listFiles();if(files==null)return messages;
        for(File marker:files)if(marker.getName().endsWith(".json")){
            File backup=new File(recovery,marker.getName().replace(".json",".mp3"));
            try{
                byte[] bytes=java.nio.file.Files.readAllBytes(marker.toPath());JSONObject r=new JSONObject(new String(bytes,"UTF-8"));Uri uri=Uri.parse(r.getString("uri"));
                write(uri,backup);messages.add("Restored: "+r.optString("name"));marker.delete();backup.delete();
            }catch(Exception e){messages.add("Could not restore "+backup.getName()+": "+e.getMessage()+" (backup kept)");}
        }
        return messages;
    }
}
