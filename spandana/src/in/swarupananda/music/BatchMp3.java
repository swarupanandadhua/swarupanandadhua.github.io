package in.swarupananda.music;

import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.provider.OpenableColumns;
import java.io.IOException;
import java.util.*;
import java.util.function.Consumer;

/** Sequential offline batch conversion, one temporary input/output at a time.
 * The chosen directory receives fresh, individually validated MP3 documents. */
final class BatchMp3 {
    static final class Item {
        final Uri source; final String name;
        Item(Uri source,String name){this.source=source;this.name=name;}
    }
    final List<Item> items; final boolean video; final int bitrate;
    BatchMp3(List<Item> selected,boolean video,int bitrate){
        if(!Arrays.asList(AudioCommand.BITRATES).contains(String.valueOf(bitrate)))throw new IllegalArgumentException("Unsupported bitrate");
        LinkedHashMap<Uri,Item> unique=new LinkedHashMap<>();
        for(Item i:selected)if(i!=null&&VideoAudioExtract.local(i.source)&&i.name!=null)unique.put(i.source,i);
        this.items=new ArrayList<>(unique.values());this.video=video;this.bitrate=bitrate;
    }
    void saveState(Bundle state){
        ArrayList<String> uris=new ArrayList<>(),names=new ArrayList<>();
        for(Item i:items){uris.add(i.source.toString());names.add(i.name);}
        state.putStringArrayList("batch-mp3-uris",uris);state.putStringArrayList("batch-mp3-names",names);
        state.putBoolean("batch-mp3-video",video);state.putInt("batch-mp3-rate",bitrate);
    }
    static BatchMp3 restore(Bundle state){
        if(state==null)return null;
        ArrayList<String> uris=state.getStringArrayList("batch-mp3-uris"),names=state.getStringArrayList("batch-mp3-names");
        if(uris==null||names==null||uris.size()!=names.size()||uris.isEmpty())return null;
        try{ArrayList<Item> items=new ArrayList<>();for(int n=0;n<uris.size();n++)items.add(new Item(Uri.parse(uris.get(n)),names.get(n)));
            return new BatchMp3(items,state.getBoolean("batch-mp3-video"),state.getInt("batch-mp3-rate"));
        }catch(Exception e){return null;}
    }
    boolean aliases(Context c,Uri candidate,List<Uri> written){
        for(Item i:items)if(VideoAudioExtract.sameSource(c,i.source,candidate))return true;
        for(Uri u:written)if(VideoAudioExtract.sameSource(c,u,candidate))return true;
        return false;
    }
    static boolean empty(Context c,Uri target){
        try(Cursor cur=c.getContentResolver().query(target,new String[]{OpenableColumns.SIZE},null,null,null)){
            return cur!=null&&cur.moveToFirst()&&!cur.isNull(0)&&cur.getLong(0)==0;
        }catch(Exception e){return false;}
    }
    String save(Context c,VideoAudioExtract.Prepared p,Uri parent,List<Uri> written)throws Exception{
        Uri output=DocumentsContract.createDocument(c.getContentResolver(),parent,"audio/mpeg",p.name);
        if(output==null||!VideoAudioExtract.local(output)||aliases(c,output,written)||!empty(c,output))
            throw new IOException("Provider did not create a confirmed new empty file; nothing overwritten");
        // Existing VideoAudioExtract.save validates full decode and hashes readback.
        VideoAudioExtract.save(c,p,output);
        written.add(output);
        String name=p.name;
        try(Cursor cur=c.getContentResolver().query(output,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){
            if(cur!=null&&cur.moveToFirst()&&!cur.isNull(0))name=cur.getString(0);
        }catch(Exception ignored){}
        return name;
    }
    List<String> run(Context c,Uri folder,Consumer<String> progress)throws Exception{
        if(!VideoAudioExtract.local(folder)||!DocumentsContract.isTreeUri(folder))throw new IOException("Choose a local device folder");
        Uri parent=DocumentsContract.buildDocumentUriUsingTree(folder,DocumentsContract.getTreeDocumentId(folder));
        ArrayList<String> report=new ArrayList<>();ArrayList<Uri> written=new ArrayList<>();
        int n=0,success=0;
        for(Item i:items){
            final String prefix=(++n)+" / "+items.size()+" · "+i.name+"\n";
            VideoAudioExtract.Prepared prepared=null;
            try{
                prepared=VideoAudioExtract.prepareMedia(c,i.source,i.name,bitrate,video,msg->progress.accept(prefix+msg));
                progress.accept(prefix+"Saving verified MP3…");
                report.add("Saved: "+i.name+" → "+save(c,prepared,parent,written));success++;
            }catch(Throwable e){String error=e.getMessage();report.add("Skipped: "+i.name+" — "+(error==null?e.getClass().getSimpleName():error)+"; original kept.");}
            finally{if(prepared!=null)prepared.cleanup();}
        }
        report.add(0,success+" of "+items.size()+" MP3 files saved. Originals unchanged.");
        return report;
    }
}
