package in.swarupananda.music;
import android.content.*;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.provider.OpenableColumns;
import org.json.*;
import java.util.*;

final class SongStore {
    static final class Song {
        String id,name,title,artist,album,albumArtist,year,genre,track,disc,composer; long duration,plays,modified;volatile int rating=MediaPreferenceState.NONE;String folder="",volume="",device="";boolean available=true;volatile List<Mp3Chapters.Chapter> chapters=Collections.emptyList();volatile boolean chaptersScanned=false;
        Song(String id){this.id=id;name="";title="";artist="";album="";albumArtist="";year="";genre="";track="";disc="";composer="";}
        String display(){return title.isEmpty()?name:title;}
        String sub(){return (artist.isEmpty()?"Unknown artist":artist)+(album.isEmpty()?"":"  •  "+album);}
        boolean mp3(){return name.toLowerCase(Locale.ROOT).endsWith(".mp3")||id.toLowerCase(Locale.ROOT).endsWith(".mp3");}
        String field(String k){switch(k){case "title":return title;case "artist":return artist;case "album":return album;case "albumArtist":return albumArtist;case "year":return year;case "genre":return genre;case "track":return track;case "disc":return disc;case "composer":return composer;default:return "";}}
        JSONObject json() throws JSONException {JSONObject o=new JSONObject();o.put("id",id);o.put("name",name);for(String k:TagWriter.FIELDS)if(!k.equals("comment"))o.put(k,field(k));o.put("duration",duration);o.put("plays",plays);o.put("rating",rating);o.put("modified",modified);o.put("folder",folder);o.put("volume",volume);o.put("device",device);o.put("available",available);o.put("chaptersScanned",chaptersScanned);JSONArray parts=new JSONArray();for(Mp3Chapters.Chapter c:chapters){JSONObject part=new JSONObject();part.put("start",c.startMs);part.put("end",c.endMs);part.put("title",c.title);parts.put(part);}o.put("chapters",parts);return o;}
        static Song load(JSONObject o){Song s=new Song(o.optString("id"));s.name=o.optString("name");s.title=o.optString("title");s.artist=o.optString("artist");s.album=o.optString("album");s.albumArtist=o.optString("albumArtist");s.year=o.optString("year");s.genre=o.optString("genre");s.track=o.optString("track");s.disc=o.optString("disc");s.composer=o.optString("composer");s.duration=o.optLong("duration");s.plays=o.optLong("plays");s.rating=MediaPreferenceState.normalize(o.optInt("rating",0));s.modified=o.optLong("modified");s.folder=o.optString("folder");s.volume=o.optString("volume");s.device=o.optString("device");s.available=o.optBoolean("available",true);s.chaptersScanned=o.optBoolean("chaptersScanned",false);JSONArray parts=o.optJSONArray("chapters");if(parts!=null){ArrayList<Mp3Chapters.Chapter> a=new ArrayList<>();for(int i=0;i<parts.length();i++){JSONObject part=parts.optJSONObject(i);if(part!=null)a.add(new Mp3Chapters.Chapter(part.optLong("start"),part.optLong("end"),part.optString("title")));}s.chapters=a;}return s;}
    }
    final SharedPreferences prefs;
    final LinkedHashMap<String,Song> songs=new LinkedHashMap<>();
    final LinkedHashMap<String,ArrayList<String>> lists=new LinkedHashMap<>();
    private static SongStore shared;
    static synchronized SongStore get(Context c){if(shared==null)shared=new SongStore(c.getApplicationContext());return shared;}
    private SongStore(Context c){prefs=c.getSharedPreferences("music-library",Context.MODE_PRIVATE);try{
        JSONArray a=new JSONArray(prefs.getString("songs","[]"));for(int i=0;i<a.length();i++){Song s=Song.load(a.getJSONObject(i));if(!s.id.isEmpty())songs.put(s.id,s);}
        JSONObject l=new JSONObject(prefs.getString("lists","{}"));Iterator<String> keys=l.keys();while(keys.hasNext()){String key=keys.next();JSONArray x=l.getJSONArray(key);ArrayList<String> ids=new ArrayList<>();for(int i=0;i<x.length();i++)if(songs.containsKey(x.getString(i)))ids.add(x.getString(i));lists.put(key,ids);}
    }catch(Exception ignored){}}
    synchronized void save(){try{JSONArray a=new JSONArray();for(Song s:songs.values())a.put(s.json());JSONObject p=new JSONObject();for(Map.Entry<String,ArrayList<String>> e:lists.entrySet())p.put(e.getKey(),new JSONArray(e.getValue()));prefs.edit().putString("songs",a.toString()).putString("lists",p.toString()).apply();}catch(Exception ignored){}}
    synchronized Song find(String id){return songs.get(id);}
    synchronized int rating(String id){Song s=songs.get(id);return s==null?MediaPreferenceState.NONE:s.rating;}
    synchronized int toggleRating(String id,int requested){Song s=songs.get(id);if(s==null)return MediaPreferenceState.NONE;s.rating=MediaPreferenceState.toggle(s.rating,requested);save();return s.rating;}
    synchronized void updateChapters(String id,List<Mp3Chapters.Chapter> parts){Song song=songs.get(id);if(song!=null){song.chapters=parts;song.chaptersScanned=true;save();}}
    static List<Mp3Chapters.Chapter> readChapters(Context c,Uri uri){
        try(java.io.InputStream in=c.getContentResolver().openInputStream(uri)){if(in!=null)return Mp3Chapters.read(in);}
        catch(Exception ignored){}
        return Collections.emptyList();
    }
    private long playRevision=0;
    synchronized long playRevision(){return playRevision;}
    synchronized void recordPlay(String id){Song s=songs.get(id);if(s!=null){s.plays++;playRevision++;save();}}
    synchronized void put(Song s){Song old=songs.get(s.id);if(old!=null){s.plays=old.plays;s.rating=old.rating;if(s.volume.isEmpty()){s.volume=old.volume;s.folder=old.folder;s.device=old.device;s.modified=old.modified;}s.available=old.available;}songs.put(s.id,s);}
    synchronized void renameSong(String old,Song s){Song prior=songs.remove(old);if(prior!=null){s.plays=prior.plays;s.rating=prior.rating;if(s.volume.isEmpty()){s.volume=prior.volume;s.folder=prior.folder;s.device=prior.device;s.modified=prior.modified;}s.available=prior.available;}songs.put(s.id,s);for(ArrayList<String> list:lists.values()){for(int i=0;i<list.size();i++)if(list.get(i).equals(old))list.set(i,s.id);}save();}
    synchronized List<Song> all(String playlist){ArrayList<Song> a=new ArrayList<>();if(playlist==null){for(Song s:songs.values())if(s.available)a.add(s);}else{List<String> ids=lists.get(playlist);if(ids!=null)for(String id:ids){Song s=songs.get(id);if(s!=null&&s.available)a.add(s);}}return a;}
    synchronized List<Song> snapshot(){return new ArrayList<>(songs.values());}
    synchronized void reconcile(LibraryScanner.Result scan){
        if(scan.successful.isEmpty())return; // failed scans must never erase the library.
        for(Map.Entry<String,String> e:scan.aliases.entrySet()){
            Song prior=songs.remove(e.getKey());Song found=scan.songs.get(e.getValue());
            if(prior!=null&&found!=null){
                found.plays=Math.max(found.plays,prior.plays);found.rating=prior.rating;if(prior.chaptersScanned){found.chapters=prior.chapters;found.chaptersScanned=true;}
                for(ArrayList<String> list:lists.values()){for(int i=0;i<list.size();i++)if(list.get(i).equals(e.getKey()))list.set(i,e.getValue());LinkedHashSet<String> unique=new LinkedHashSet<>(list);list.clear();list.addAll(unique);}
            }
        }
        for(Song prior:songs.values()){
            if(!scan.songs.containsKey(prior.id)&&(prior.volume.isEmpty()||scan.successful.contains(prior.volume)||!scan.volumes.contains(prior.volume)))prior.available=false;
        }
        for(Song found:scan.songs.values()){
            Song prior=songs.get(found.id);if(prior!=null){
                found.plays=Math.max(prior.plays,found.plays);if(prior.rating!=0||found.rating==0)found.rating=prior.rating;
                if(prior.modified==found.modified&&prior.chaptersScanned){found.chapters=prior.chapters;found.chaptersScanned=true;}
                if(prior.modified==found.modified){found.albumArtist=prior.albumArtist;found.genre=prior.genre;found.disc=prior.disc;}
            }
            found.available=true;songs.put(found.id,found);
        }
        save();
    }
    synchronized List<String> names(){return new ArrayList<>(lists.keySet());}
    synchronized boolean addList(String name){if(name.trim().isEmpty()||lists.containsKey(name))return false;lists.put(name,new ArrayList<String>());save();return true;}
    synchronized void addTo(String list,Collection<String> ids){ArrayList<String> a=lists.get(list);if(a!=null){for(String id:ids)if(songs.containsKey(id)&&!a.contains(id))a.add(id);save();}}
    synchronized void removeFrom(String list,Collection<String> ids){ArrayList<String>a=lists.get(list);if(a!=null){a.removeAll(ids);save();}}
    synchronized void deleteList(String list){lists.remove(list);save();}
    synchronized boolean renameList(String old,String name){if(name.trim().isEmpty()||lists.containsKey(name)||!lists.containsKey(old))return false;ArrayList<String>a=lists.remove(old);lists.put(name,a);save();return true;}
    synchronized void removeSongs(Collection<String> ids){for(String id:ids)songs.remove(id);for(ArrayList<String>a:lists.values())a.removeAll(ids);save();}
    static String meta(MediaMetadataRetriever r,int k){String s=r.extractMetadata(k);return s==null?"":s.trim();}
    static Song read(Context c,Uri uri) throws Exception {
        Song s=new Song(uri.toString());
        try(Cursor cur=c.getContentResolver().query(uri,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){if(cur!=null&&cur.moveToFirst())s.name=cur.getString(0);}catch(Exception ignored){}
        if(s.name==null||s.name.isEmpty())s.name=uri.getLastPathSegment()==null?"Audio":uri.getLastPathSegment();
        MediaMetadataRetriever r=new MediaMetadataRetriever();try{
            r.setDataSource(c,uri);s.title=meta(r,MediaMetadataRetriever.METADATA_KEY_TITLE);s.artist=meta(r,MediaMetadataRetriever.METADATA_KEY_ARTIST);s.album=meta(r,MediaMetadataRetriever.METADATA_KEY_ALBUM);s.albumArtist=meta(r,MediaMetadataRetriever.METADATA_KEY_ALBUMARTIST);s.year=meta(r,MediaMetadataRetriever.METADATA_KEY_YEAR);s.genre=meta(r,MediaMetadataRetriever.METADATA_KEY_GENRE);s.track=meta(r,MediaMetadataRetriever.METADATA_KEY_CD_TRACK_NUMBER);s.disc=meta(r,MediaMetadataRetriever.METADATA_KEY_DISC_NUMBER);s.composer=meta(r,MediaMetadataRetriever.METADATA_KEY_COMPOSER);try{s.duration=Long.parseLong(meta(r,MediaMetadataRetriever.METADATA_KEY_DURATION));}catch(Exception ignored){}
        }finally{r.release();}
        s.chapters=s.mp3()?readChapters(c,uri):Collections.<Mp3Chapters.Chapter>emptyList();s.chaptersScanned=true;return s;
    }
}
