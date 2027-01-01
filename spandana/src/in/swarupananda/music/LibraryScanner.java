package in.swarupananda.music;

import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.provider.DocumentsContract;
import java.io.File;
import java.util.*;

/** MediaStore scans specific mounted volumes, including removable SD cards. */
final class LibraryScanner {
    static final class Result {
        final LinkedHashMap<String,SongStore.Song> songs=new LinkedHashMap<>();
        final HashSet<String> volumes=new HashSet<>(),successful=new HashSet<>();
        final ArrayList<String> failures=new ArrayList<>();
        final HashMap<String,String> aliases=new HashMap<>();
    }
    static String value(Cursor c,String col){int i=c.getColumnIndex(col);if(i<0||c.isNull(i))return "";String s=c.getString(i);return s==null||"<unknown>".equalsIgnoreCase(s)?"":s;}
    static long number(Cursor c,String col){int i=c.getColumnIndex(col);return i<0||c.isNull(i)?0:c.getLong(i);}
    static boolean exists(Context context,Uri u){
        try(ParcelFileDescriptor f=context.getContentResolver().openFileDescriptor(u,"r")){return f!=null;}
        catch(Exception e){return false;}
    }
    static Result scan(Context context,List<SongStore.Song> old) {
        Result result=new Result();
        if(Build.VERSION.SDK_INT>=29)result.volumes.addAll(MediaStore.getExternalVolumeNames(context));
        else result.volumes.add("external");
        for(String vol:result.volumes){
            Uri base=MediaStore.Audio.Media.getContentUri(vol);
            ArrayList<String> columns=new ArrayList<>(Arrays.asList("_id","_display_name","title","artist","album","duration","date_modified","mime_type","year","track","composer"));
            columns.add(Build.VERSION.SDK_INT>=29?"relative_path":"_data");
            LinkedHashMap<String,SongStore.Song> partial=new LinkedHashMap<>();
            try(Cursor c=context.getContentResolver().query(base,columns.toArray(new String[0]),
                null,null,null)){
                if(c==null)throw new IllegalStateException("Media index unavailable");
                while(c.moveToNext()){
                    String name=value(c,"_display_name");if(name.isEmpty()||!MediaTypes.audio(name,value(c,"mime_type")))continue;
                    long id=number(c,"_id");if(id<=0)continue;Uri uri=ContentUris.withAppendedId(base,id);
                    if(!exists(context,uri))continue;
                    SongStore.Song s=new SongStore.Song(uri.toString());s.name=name;s.title=value(c,"title");s.artist=value(c,"artist");s.album=value(c,"album");s.duration=number(c,"duration");s.modified=number(c,"date_modified");s.year=value(c,"year");s.track=value(c,"track");s.composer=value(c,"composer");s.volume=vol;
                    if(Build.VERSION.SDK_INT>=29){s.folder=FolderNames.clean(value(c,"relative_path"));s.device=MediaStore.VOLUME_EXTERNAL_PRIMARY.equals(vol)?"Internal storage":"SD card";}
                    else{
                        String path=value(c,"_data");String parent=new File(path).getParent();s.folder=FolderNames.clean(parent);
                        s.device=path.startsWith("/storage/emulated/")||path.startsWith("/sdcard/")?"Internal storage":"SD card";if(s.folder.matches("/storage/emulated/[0-9]+")||s.folder.equals("/sdcard")||s.folder.matches("/storage/[A-Fa-f0-9-]+"))s.folder="";
                    }
                    s.available=true;partial.put(s.id,s);
                }
                result.songs.putAll(partial);result.successful.add(vol);
            }catch(Exception e){result.failures.add(vol+": "+e.getClass().getSimpleName());}
        }
        // Migrate SAF-backed IDs from earlier app versions to canonical media IDs.
        Set<String> claimed=new HashSet<>();
        for(SongStore.Song prior:old){
            if(result.songs.containsKey(prior.id)||!prior.volume.isEmpty())continue;
            String match=null;Uri source=Uri.parse(prior.id);
            if(Build.VERSION.SDK_INT>=29)try{
                Uri media=MediaStore.getMediaUri(context,source);
                if(media!=null){
                    if(result.songs.containsKey(media.toString()))match=media.toString();
                    else try(Cursor c=context.getContentResolver().query(media,new String[]{"_id","volume_name"},null,null,null)){
                        if(c!=null&&c.moveToFirst()){String v=value(c,"volume_name");long n=number(c,"_id");if(!v.isEmpty()){String canonical=ContentUris.withAppendedId(MediaStore.Audio.Media.getContentUri(v),n).toString();if(result.songs.containsKey(canonical))match=canonical;}}
                    }
                }
            }catch(Exception ignored){}
            if(match==null)try{
                String doc=DocumentsContract.getDocumentId(source);
                int colon=doc.indexOf(':');
                if(colon>0&&"com.android.externalstorage.documents".equals(source.getAuthority())){
                    String vol=doc.substring(0,colon),rel=doc.substring(colon+1);int slash=rel.lastIndexOf('/');String folder=slash<0?"":rel.substring(0,slash),name=slash<0?rel:rel.substring(slash+1);
                    String target=vol.equalsIgnoreCase("primary")?"external_primary":vol.toLowerCase(Locale.ROOT);
                    for(SongStore.Song x:result.songs.values())if(x.name.equals(name)&&((x.volume.equalsIgnoreCase(target)&&FolderNames.clean(x.folder).equals(FolderNames.clean(folder)))||(Build.VERSION.SDK_INT<29&&x.folder.endsWith("/"+folder)))){if(match!=null){match=null;break;}match=x.id;}
                }
            }catch(Exception ignored){}
            // Conservative fallback: uniquely matching filename and duration, not arbitrary title.
            if(match==null&&prior.duration>0){for(SongStore.Song x:result.songs.values())if(x.name.equals(prior.name)&&Math.abs(x.duration-prior.duration)<750){if(match!=null){match=null;break;}match=x.id;}}
            if(match!=null&&!claimed.contains(match)){result.aliases.put(prior.id,match);claimed.add(match);}
        }
        return result;
    }
}
