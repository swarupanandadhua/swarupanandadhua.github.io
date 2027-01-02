package in.swarupananda.music;

import android.app.AlertDialog;
import android.content.*;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.*;
import android.media.AudioManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.os.Handler;
import android.os.Looper;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.text.*;
import android.util.LruCache;
import android.util.Size;
import android.view.*;
import android.widget.*;
import java.io.InputStream;
import java.util.*;
import java.util.concurrent.*;

/** On-device gallery/video browser. No internet; explicit local file operations only.
 * Content URIs stay scoped to the OS grant and original media are never copied.
 * Small cached thumbnails and local favorite/resume metadata are retained. Edited photos are saved as copies.
 */
final class VisualLibrary {
    static final class Item {
        final Uri uri;final String title,folder,group,mime;final long modified,duration,size;final int width,height;
        Item(Uri uri,String title,String folder,String group,String mime,long modified,long duration,long size,int width,int height){this.uri=uri;this.title=title;this.folder=folder;this.group=group;this.mime=mime;this.modified=modified;this.duration=duration;this.size=size;this.width=width;this.height=height;}
    }
    static final class Album {
        final String key,name;final Item cover;int count;
        Album(Item i){key=i.group;name=i.folder;cover=i;}
        Album(String name,Item cover,int count){this.key=name;this.name=name;this.cover=cover;this.count=count;}
    }
    final MainActivity a;
    final LinearLayout view,library,viewer;
    final TextView status;
    final Button access,folderButton,sortButton,favoriteFilter,albumButton,manageAlbumButton;
    final EditText search;
    final GridView grid;
    final SharedPreferences prefs;
    final ExecutorService scanner=Executors.newSingleThreadExecutor();
    final ThreadPoolExecutor images=new ThreadPoolExecutor(2,2,0,TimeUnit.MILLISECONDS,new LinkedBlockingQueue<Runnable>(48),new ThreadPoolExecutor.DiscardOldestPolicy());
    final LruCache<String,Bitmap> cache=new LruCache<String,Bitmap>(16000){@Override protected int sizeOf(String k,Bitmap b){return Math.max(1,b.getByteCount()/1024);}};
    final ArrayList<Item> all=new ArrayList<>(),shown=new ArrayList<>();
    final ArrayList<Album> albums=new ArrayList<>();
    final HashSet<String> favorites;final AlbumMembership photoAlbums,videoAlbums;
    volatile boolean video,active,closed;boolean folderMode,albumMode,onlyFavorites,nameSort,foreground=true,manualItem;String group;volatile int generation;int viewerGeneration;
    final Tiles adapter;
    private FocusVideoView movie;private MediaPlayer mediaPlayer;private FrameLayout videoStage;private boolean fillVideo;private float playbackSpeed=1f;private Button speedControl;
    private Item current;
    private TextView viewerTitle;
    private boolean movieReady;
    private int resumePos;
    private boolean slideshow;private final Handler slideHandler=new Handler(Looper.getMainLooper());
    private final Runnable slideTick=()->{if(slideshow&&active&&foreground&&current!=null&&!video){int at=shown.indexOf(current);if(at>=0&&at+1<shown.size())pagePhoto(1,true);else stopSlideshow();}};
    private Button slideButton;
    private DeleteBatch deletePending;
    private static final class DeleteBatch {
        final List<Item> items;final ArrayList<Uri> before=new ArrayList<>();final boolean wasVideo,trash;
        final LinkedHashSet<Uri> removed=new LinkedHashSet<>(),unavailable=new LinkedHashSet<>();final ArrayList<String> report=new ArrayList<>();
        int index;boolean retried;
        DeleteBatch(List<Item> items,List<Item> shown,boolean video,boolean trash){
            this.items=new ArrayList<>(items);for(Item item:shown)before.add(item.uri);
            wasVideo=video;this.trash=trash;
        }
    }
    private final LinkedHashSet<Uri> renameSelected=new LinkedHashSet<>();
    private boolean selectingRename;private Button selectRenameButton,renameSelectionButton,deleteSelectionButton,extractSelectionButton,addAlbumSelection,removeAlbumSelection;private LinearLayout renameBar;
    private MediaController movieController;private final Map<View,Integer> pipVisibility=new LinkedHashMap<>();
    private final BroadcastReceiver noisy=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){if(movie!=null)pauseVideo();}};
    VisualLibrary(MainActivity activity) {
        a=activity;prefs=a.getSharedPreferences("visual-library-v5",Context.MODE_PRIVATE);
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)a.registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);else a.registerReceiver(noisy,filter);
        favorites=new HashSet<>(prefs.getStringSet("favorites",Collections.<String>emptySet()));photoAlbums=readAlbums("photo-albums");videoAlbums=readAlbums("video-albums");
        view=a.column();library=a.column();viewer=a.column();viewer.setVisibility(View.GONE);
        view.addView(library,new LinearLayout.LayoutParams(-1,0,1));view.addView(viewer,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout controls=a.row();Button scan=a.icon("refresh","Refresh local media");folderButton=a.icon("folder","Folders");sortButton=a.icon("sort","Sort: newest");favoriteFilter=a.icon("heart","Favorites");albumButton=a.icon("album","Browse in-app albums");manageAlbumButton=a.icon("playlist-add","Create or manage album");
        for(Button x:new Button[]{scan,folderButton,albumButton,manageAlbumButton,sortButton,favoriteFilter}){LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(a.dp(48),a.dp(48));lp.setMargins(0,0,a.dp(2),0);controls.addView(x,lp);}
        HorizontalScrollView toolbar=new HorizontalScrollView(a);toolbar.setHorizontalScrollBarEnabled(false);toolbar.addView(controls);library.addView(toolbar,new LinearLayout.LayoutParams(-1,a.dp(48)));scan.setOnClickListener(v->{if(!a.bulkBusy())refresh(true);});
        folderButton.setOnClickListener(v->{if(a.bulkBusy())return;clearRename();if(albumMode){albumMode=false;group=null;folderMode=true;}else if(group!=null){group=null;folderMode=true;}else folderMode=!folderMode;render();});
        albumButton.setOnClickListener(v->toggleAlbumScope());
        manageAlbumButton.setOnClickListener(v->manageAlbums());
        sortButton.setOnClickListener(v->{if(a.bulkBusy())return;nameSort=!nameSort;render();});
        favoriteFilter.setOnClickListener(v->{if(a.bulkBusy())return;clearRename();onlyFavorites=!onlyFavorites;if(!albumMode)group=null;render();});
        a.space(library,6);
        search=new EditText(a);search.setSingleLine(true);search.setTextColor(MainActivity.INK);search.setHintTextColor(MainActivity.MUTED);search.setTextSize(14);search.setBackground(a.round(MainActivity.CARD,MainActivity.BORDER,18));a.pad(search,12,4,12,4);library.addView(search,new LinearLayout.LayoutParams(-1,a.dp(48)));
        search.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int st,int c,int af){}public void onTextChanged(CharSequence s,int st,int before,int count){if(!renameSelected.isEmpty())clearRename();render();}public void afterTextChanged(Editable e){}});
        status=a.text("",12,MainActivity.MUTED,false);a.pad(status,2,8,2,6);
        LinearLayout statusRow=a.row();statusRow.addView(status,new LinearLayout.LayoutParams(0,-2,1));Button openFile=a.icon("folder-open","Open local photo or video file");controls.addView(openFile,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));openFile.setOnClickListener(v->{if(selectingRename)Toast.makeText(a,"Finish selection before opening a file",Toast.LENGTH_SHORT).show();else pickFile();});
        selectRenameButton=a.icon("select","Select photos or videos");controls.addView(selectRenameButton,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));selectRenameButton.setOnClickListener(v->{if(a.bulkBusy())return;selectingRename=!selectingRename;if(!selectingRename)renameSelected.clear();paintRenameAndRender();});library.addView(statusRow);
        renameBar=a.row();renameBar.setGravity(Gravity.START|Gravity.CENTER_VERTICAL);Button allShown=a.icon("select-all","Select all visible"),clearSelection=a.icon("close","Clear selection");renameSelectionButton=a.icon("rename","Rename (0)");deleteSelectionButton=a.icon("delete","Delete selected media");deleteSelectionButton.setTextColor(MainActivity.DANGER);extractSelectionButton=a.icon("extract","Extract MP3 from selected videos");addAlbumSelection=a.icon("playlist-add","Add selected media to album");removeAlbumSelection=a.icon("remove","Remove selected references from album");
        LinearLayout selectionControls=a.row();
        for(Button x:new Button[]{allShown,renameSelectionButton,deleteSelectionButton,extractSelectionButton,addAlbumSelection,removeAlbumSelection,clearSelection})selectionControls.addView(x,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
        HorizontalScrollView selectionScroll=new HorizontalScrollView(a);selectionScroll.setHorizontalScrollBarEnabled(false);selectionScroll.addView(selectionControls);renameBar.addView(selectionScroll,new LinearLayout.LayoutParams(-1,a.dp(48)));renameBar.setVisibility(View.GONE);library.addView(renameBar);
        allShown.setOnClickListener(v->{if(a.bulkBusy())return;if(folderMode&&group==null){Toast.makeText(a,"Open a folder or switch to files first",Toast.LENGTH_SHORT).show();return;}int extra=0;for(Item i:shown)if(!renameSelected.contains(i.uri))extra++;if(renameSelected.size()+extra>BulkRenamePlanner.MAX_FILES){Toast.makeText(a,"Select at most "+BulkRenamePlanner.MAX_FILES+" files",Toast.LENGTH_LONG).show();return;}for(Item i:shown)renameSelected.add(i.uri);paintRenameAndRender();});
        clearSelection.setOnClickListener(v->{if(a.bulkBusy())return;renameSelected.clear();paintRenameAndRender();});
        renameSelectionButton.setOnClickListener(v->{if(!a.bulkBusy()){LinkedHashSet<Uri> targets=new LinkedHashSet<>();for(Item item:selectedItems())targets.add(item.uri);if(!targets.isEmpty())new BulkRename(a,targets).open();}});
        deleteSelectionButton.setOnClickListener(v->confirmDelete(selectedItems()));
        extractSelectionButton.setOnClickListener(v->{List<Item> chosen=selectedItems();if(!video||chosen.isEmpty()||a.bulkBusy())return;if(chosen.size()==1){a.extractVideoAudio(chosen.get(0).uri,chosen.get(0).title);return;}ArrayList<BatchMp3.Item> media=new ArrayList<>();for(Item i:chosen)media.add(new BatchMp3.Item(i.uri,i.title));a.batchMp3Dialog(media,true,0);});
        addAlbumSelection.setOnClickListener(v->addSelectionToAlbum());
        removeAlbumSelection.setOnClickListener(v->{if(a.bulkBusy()||!albumMode||group==null||renameSelected.isEmpty())return;ArrayList<String> ids=selectedIds();String name=group;new AlertDialog.Builder(a).setTitle("Remove selected references?").setMessage("Files stay on your device. Only their membership in this album is removed.").setNegativeButton("Cancel",null).setPositiveButton("Remove",(d,w)->{albumStore().remove(name,ids);saveAlbums();clearRename();render();}).show();});
        access=a.chip("Choose media access");library.addView(access,new LinearLayout.LayoutParams(-1,a.dp(48)));access.setVisibility(View.GONE);access.setOnClickListener(v->askAccess());
        grid=new GridView(a);grid.setNumColumns(GridView.AUTO_FIT);grid.setColumnWidth(a.dp(116));grid.setStretchMode(GridView.STRETCH_COLUMN_WIDTH);grid.setHorizontalSpacing(a.dp(7));grid.setVerticalSpacing(a.dp(7));grid.setPadding(0,0,0,a.dp(8));grid.setClipToPadding(false);grid.setCacheColorHint(Color.TRANSPARENT);
        adapter=new Tiles();grid.setAdapter(adapter);library.addView(grid,new LinearLayout.LayoutParams(-1,0,1));
        grid.setOnItemClickListener((p,v,pos,id)->{if(a.bulkBusy())return;if(folderMode&&group==null){clearRename();group=albums.get(pos).key;search.setText("");render();}else if(selectingRename)toggleRename(shown.get(pos));else open(shown.get(pos));});
        grid.setOnItemLongClickListener((p,v,pos,id)->{if(a.bulkBusy())return true;if(folderMode&&group==null)return false;if(selectingRename)toggleRename(shown.get(pos));else details(shown.get(pos));return true;});
    }
    void toggleAlbumScope(){if(a.bulkBusy())return;clearRename();if(albumMode&&group!=null){group=null;}else{albumMode=!albumMode;folderMode=albumMode;group=null;}onlyFavorites=false;search.setText("");render();}
    AlbumMembership albumStore(){return video?videoAlbums:photoAlbums;}
    AlbumMembership readAlbums(String key){AlbumMembership result=new AlbumMembership();try{org.json.JSONObject obj=new org.json.JSONObject(prefs.getString(key,"{}"));Iterator<String> names=obj.keys();while(names.hasNext()){String name=names.next();if(!result.create(name))continue;org.json.JSONArray values=obj.optJSONArray(name);ArrayList<String> ids=new ArrayList<>();if(values!=null)for(int n=0;n<values.length();n++)ids.add(values.optString(n));result.add(name.trim(),ids);}}catch(Exception ignored){}return result;}
    String serializeAlbums(AlbumMembership store){org.json.JSONObject out=new org.json.JSONObject();try{for(String name:store.names())out.put(name,new org.json.JSONArray(store.members(name)));}catch(Exception ignored){}return out.toString();}
    void saveBothAlbums(){prefs.edit().putString("photo-albums",serializeAlbums(photoAlbums)).putString("video-albums",serializeAlbums(videoAlbums)).apply();}
    void saveAlbums(){saveBothAlbums();}
    ArrayList<String> selectedIds(){ArrayList<String> ids=new ArrayList<>();for(Item i:selectedItems())ids.add(i.uri.toString());return ids;}
    void manageAlbums(){
        if(a.bulkBusy())return;ArrayList<String> options=new ArrayList<>();options.add("Create in-app album");
        if(albumMode&&group!=null){options.add("Rename album");options.add("Remove album (keep files)");}
        new AlertDialog.Builder(a).setTitle(video?"Video albums":"Photo albums").setItems(options.toArray(new String[0]),(d,w)->{
            if(w==0)albumNameDialog(null,Collections.<String>emptyList());
            else if(w==1)albumNameDialog(group,Collections.<String>emptyList());
            else if(w==2){String name=group;new AlertDialog.Builder(a).setTitle("Remove album?").setMessage("Only the in-app album is removed. All media files remain on your device.").setNegativeButton("Cancel",null).setPositiveButton("Remove",(x,y)->{albumStore().deleteAlbum(name);saveAlbums();group=null;clearRename();render();}).show();}
        }).setNegativeButton("Cancel",null).show();
    }
    void albumNameDialog(String old,List<String> add){
        EditText input=new EditText(a);input.setSingleLine(true);input.setHint("Album name");if(old!=null)input.setText(old);
        AlertDialog dialog=new AlertDialog.Builder(a).setTitle(old==null?"Create in-app album":"Rename album").setView(input).setNegativeButton("Cancel",null).setPositiveButton("Save",null).create();
        dialog.setOnShowListener(d->dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{if(a.bulkBusy())return;String name=input.getText().toString().trim();boolean ok=old==null?albumStore().create(name):albumStore().rename(old,name);if(!ok){input.setError("Enter a unique album name (1–80 characters, no slashes).");return;}albumStore().add(name,add);saveAlbums();albumMode=true;folderMode=true;group=name;onlyFavorites=false;clearRename();search.setText("");render();dialog.dismiss();}));dialog.show();
    }
    void addSelectionToAlbum(){
        if(a.bulkBusy())return;ArrayList<String> chosen=selectedIds();if(chosen.isEmpty())return;
        ArrayList<String> names=new ArrayList<>();names.add("Create a new in-app album");names.addAll(albumStore().names());
        new AlertDialog.Builder(a).setTitle("Add "+chosen.size()+" selected items to album").setItems(names.toArray(new String[0]),(d,w)->{if(w==0)albumNameDialog(null,chosen);else{String name=names.get(w);albumStore().add(name,chosen);saveAlbums();clearRename();render();Toast.makeText(a,"Added to "+name+" (files unchanged).",Toast.LENGTH_SHORT).show();}}).setNegativeButton("Cancel",null).show();
    }
    void toggleRename(Item item){
        if(a.bulkBusy())return;if(!renameSelected.remove(item.uri)){if(renameSelected.size()>=BulkRenamePlanner.MAX_FILES){Toast.makeText(a,"Select at most "+BulkRenamePlanner.MAX_FILES+" files",Toast.LENGTH_SHORT).show();return;}renameSelected.add(item.uri);}
        paintRenameAndRender();
    }
    List<Item> selectedItems(){ArrayList<Item> items=new ArrayList<>();for(Item i:shown)if(renameSelected.contains(i.uri))items.add(i);return items;}
    void paintRenameAndRender(){paintRename();adapter.notifyDataSetChanged();}
    void paintRename(){if(renameBar==null)return;renameBar.setVisibility(selectingRename?View.VISIBLE:View.GONE);selectRenameButton.setText(selectingRename?"Cancel selection":"Select photos or videos");a.iconState(selectRenameButton,selectingRename?"close":"select");renameSelectionButton.setText("Rename ("+renameSelected.size()+")");a.iconBadge(renameSelectionButton,renameSelected.isEmpty()?"":String.valueOf(renameSelected.size()));renameSelectionButton.setEnabled(!renameSelected.isEmpty()&&!a.bulkBusy());deleteSelectionButton.setEnabled(!renameSelected.isEmpty()&&!a.bulkBusy());deleteSelectionButton.setText("Delete "+renameSelected.size()+" selected media");a.iconBadge(deleteSelectionButton,renameSelected.isEmpty()?"":String.valueOf(renameSelected.size()));extractSelectionButton.setVisibility(video?View.VISIBLE:View.GONE);extractSelectionButton.setEnabled(video&&!renameSelected.isEmpty()&&!a.bulkBusy());addAlbumSelection.setEnabled(!renameSelected.isEmpty()&&!a.bulkBusy());removeAlbumSelection.setVisibility(albumMode&&group!=null?View.VISIBLE:View.GONE);removeAlbumSelection.setEnabled(!renameSelected.isEmpty()&&!a.bulkBusy());}
    void clearRename(){selectingRename=false;renameSelected.clear();paintRename();}
    void refreshAfterRename(){clearRename();if(active){closeViewer();refresh(false);}}
    boolean granted(String permission){return a.checkSelfPermission(permission)==PackageManager.PERMISSION_GRANTED;}
    boolean full(){return granted(Build.VERSION.SDK_INT>=33?(video?android.Manifest.permission.READ_MEDIA_VIDEO:android.Manifest.permission.READ_MEDIA_IMAGES):android.Manifest.permission.READ_EXTERNAL_STORAGE);}
    boolean partial(){return Build.VERSION.SDK_INT>=34&&granted(android.Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED)&&!full();}
    void askAccess(){
        if(Build.VERSION.SDK_INT>=34)a.requestPermissions(new String[]{video?android.Manifest.permission.READ_MEDIA_VIDEO:android.Manifest.permission.READ_MEDIA_IMAGES,android.Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED},MainActivity.VISUAL_PERM);
        else a.requestPermissions(new String[]{Build.VERSION.SDK_INT>=33?(video?android.Manifest.permission.READ_MEDIA_VIDEO:android.Manifest.permission.READ_MEDIA_IMAGES):android.Manifest.permission.READ_EXTERNAL_STORAGE},MainActivity.VISUAL_PERM);
    }
    void pickFile(){
        Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);pick.setType("*/*");pick.addCategory(Intent.CATEGORY_OPENABLE);pick.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try{a.startActivityForResult(pick,MainActivity.VISUAL_OPEN);}catch(Exception e){Toast.makeText(a,"File picker unavailable.",Toast.LENGTH_SHORT).show();}
    }
    void openPicked(Uri uri){
        if(!active||closed||!"content".equals(uri.getScheme()))return;
        final int g=++generation;final boolean videos=video;
        scanner.submit(()->{
            try{
                String title="Local file";long size=0;try(Cursor c=a.getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME,android.provider.OpenableColumns.SIZE},null,null,null)){if(c!=null&&c.moveToFirst()){if(!c.isNull(0))title=c.getString(0);if(!c.isNull(1))size=c.getLong(1);}}
                String mime=nonnull(a.getContentResolver().getType(uri),videos?"video/*":"image/*");long duration=0;int width=0,height=0;
                if(videos){android.media.MediaExtractor extractor=new android.media.MediaExtractor();boolean found=false;
                    try{extractor.setDataSource(a,uri,null);for(int t=0;t<extractor.getTrackCount();t++){android.media.MediaFormat f=extractor.getTrackFormat(t);String m=f.getString(android.media.MediaFormat.KEY_MIME);if(m!=null&&m.startsWith("video/")){found=true;if(f.containsKey(android.media.MediaFormat.KEY_WIDTH))width=f.getInteger(android.media.MediaFormat.KEY_WIDTH);if(f.containsKey(android.media.MediaFormat.KEY_HEIGHT))height=f.getInteger(android.media.MediaFormat.KEY_HEIGHT);if(f.containsKey(android.media.MediaFormat.KEY_DURATION))duration=f.getLong(android.media.MediaFormat.KEY_DURATION)/1000;}}}finally{extractor.release();}
                    if(!found)throw new java.io.IOException("No supported video stream");
                    if(!mime.startsWith("video/"))mime="video/*";
                }else if(!mime.startsWith("image/"))mime="image/*";
                final Item item=new Item(uri,title,"Selected file","single-document",mime,0,duration,size,width,height);
                a.runOnUiThread(()->{if(active&&!closed&&g==generation&&video==videos){open(item);manualItem=true;}});
            }catch(Exception e){a.runOnUiThread(()->{if(active&&!closed&&g==generation)Toast.makeText(a,"This file could not be opened as "+(videos?"video":"photo")+". Device format or codec may be unsupported.",Toast.LENGTH_LONG).show();});}
        });
    }
    void show(boolean videos,boolean request){
        active=true;clearRename();video=videos;group=null;folderMode=false;albumMode=false;onlyFavorites=false;nameSort=false;
        all.clear();search.setText("");library.setVisibility(View.VISIBLE);viewer.setVisibility(View.GONE);
        refresh(request);
    }
    void resume(){foreground=true;if(active){if(current!=null&&!manualItem&&(!full()&&!partial()))closeViewer();if(current==null)refresh(false);}}
    void pause(){foreground=false;stopSlideshow();pauseVideo();}
    void pauseVideo(){if(movie!=null&&movieReady){saveVideo();movie.pause();}}
    void hide(){active=false;clearRename();stopSlideshow();generation++;closeViewer();all.clear();shown.clear();albums.clear();adapter.notifyDataSetChanged();cache.evictAll();}
    void close(){closed=true;stopSlideshow();hide();scanner.shutdownNow();images.shutdownNow();try{a.unregisterReceiver(noisy);}catch(Exception ignored){}}
    boolean back(){if(selectingRename){clearRename();adapter.notifyDataSetChanged();return true;}if(current!=null){closeViewer();return true;}if(group!=null){group=null;render();return true;}if(albumMode){albumMode=false;folderMode=false;render();return true;}return false;}
    void refresh(boolean request){
        if(!active||closed)return;int g=++generation;
        if(!a.bulkBusy())clearRename();all.clear();render();cache.evictAll();
        if(!full()&&!partial()){status.setText("Allow "+(video?"video":"photo")+" access to browse local media.");access.setVisibility(View.VISIBLE);if(request)askAccess();return;}
        access.setVisibility(partial()?View.VISIBLE:View.GONE);access.setText(partial()?"Choose more media":"Choose media access");
        status.setText("Scanning local storage…");final boolean requestedVideo=video;
        scanner.submit(()->{
            List<Item> result;String problem=null;
            try{result=query(requestedVideo);}catch(Exception e){result=Collections.emptyList();problem="Could not read this media library. Check access and refresh.";}
            final List<Item> media=result;final String failure=problem;a.runOnUiThread(()->{if(closed||!active||g!=generation||requestedVideo!=video)return;all.clear();all.addAll(media);if(failure==null){HashSet<Uri> accessible=new HashSet<>();for(Item i:media)accessible.add(i.uri);renameSelected.retainAll(accessible);}render();if(failure!=null)status.setText(failure);});
        });
    }
    List<Item> query(boolean videos){
        ArrayList<Item> items=new ArrayList<>();Set<String> volumes=Build.VERSION.SDK_INT>=29?MediaStore.getExternalVolumeNames(a):Collections.singleton("external");
        for(String volume:volumes){
            Uri collection=videos?MediaStore.Video.Media.getContentUri(volume):MediaStore.Images.Media.getContentUri(volume);
            String[] fields={"_id","_display_name","mime_type","date_modified","_size","width","height",videos?"duration":"_id",Build.VERSION.SDK_INT>=29?"relative_path":"bucket_display_name","bucket_display_name","bucket_id"};
            String where=Build.VERSION.SDK_INT>=30?"is_pending=0 AND is_trashed=0":Build.VERSION.SDK_INT==29?"is_pending=0":null;
            try(Cursor c=a.getContentResolver().query(collection,fields,where,null,"date_modified DESC")){
                if(c==null)continue;
                while(c.moveToNext()&&!Thread.currentThread().isInterrupted()){
                    String display=nonnull(c.getString(1),"Untitled"),path=nonnull(c.getString(8),""),bucket=nonnull(c.getString(9),"Storage");
                    String folder=path.isEmpty()?bucket:FolderNames.last(path,bucket);
                    String key=volume+"|"+(path.isEmpty()?nonnull(c.getString(10),bucket):path);
                    items.add(new Item(ContentUris.withAppendedId(collection,c.getLong(0)),display,folder,key,nonnull(c.getString(2),videos?"video/*":"image/*"),c.getLong(3),videos?c.getLong(7):0,c.getLong(4),c.getInt(5),c.getInt(6)));
                }
            }
        }
        return items;
    }
    static String nonnull(String value,String fallback){return value==null||value.isEmpty()?fallback:value;}
    void render(){
        shown.clear();albums.clear();String q=search.getText().toString().trim().toLowerCase(Locale.ROOT);
        LinkedHashMap<String,Album> map=new LinkedHashMap<>();
        if(albumMode&&group==null){
            for(String name:albumStore().names()){
                if(!name.toLowerCase(Locale.ROOT).contains(q))continue;
                Item cover=null;int count=0;for(Item item:all)if(albumStore().has(name,item.uri.toString())&&(!onlyFavorites||favorites.contains(item.uri.toString()))){if(cover==null)cover=item;count++;}
                map.put(name,new Album(name,cover,count));
            }
        }else for(Item i:all){
            if(onlyFavorites&&!favorites.contains(i.uri.toString()))continue;
            if(group!=null&&(albumMode?!albumStore().has(group,i.uri.toString()):!group.equals(i.group)))continue;
            if(folderMode&&group==null){
                if(!i.folder.toLowerCase(Locale.ROOT).contains(q))continue;
                Album album=map.get(i.group);if(album==null){album=new Album(i);map.put(i.group,album);}album.count++;
            }else if((i.title+" "+i.folder).toLowerCase(Locale.ROOT).contains(q))shown.add(i);
        }
        albums.addAll(map.values());
        Collections.sort(albums,(x,y)->x.name.compareToIgnoreCase(y.name));
        Collections.sort(shown,(x,y)->nameSort?x.title.compareToIgnoreCase(y.title):Long.compare(y.modified,x.modified));
        folderButton.setText(!albumMode&&group!=null?"Back to folders":!albumMode&&folderMode?"Show all media":"Browse folders");a.iconState(folderButton,!albumMode&&group!=null?"folder-up":!albumMode&&folderMode?"gallery":"folder");
        albumButton.setText(albumMode?(group!=null?"Back to albums":"Show all media"):"Browse in-app albums");a.iconState(albumButton,albumMode?(group!=null?"folder-up":"gallery"):"album");albumButton.setSelected(albumMode);albumButton.setBackground(a.round(albumMode?MainActivity.PRIMARY_CONTAINER:MainActivity.SURFACE_LOW,0,24));sortButton.setText(nameSort?"Sort: name":"Sort: newest");favoriteFilter.setText(onlyFavorites?"Show all items":"Show favorites");favoriteFilter.setSelected(onlyFavorites);favoriteFilter.setBackground(a.round(onlyFavorites?MainActivity.PRIMARY_CONTAINER:MainActivity.SURFACE_LOW,0,24));
        search.setHint(folderMode&&group==null?(albumMode?"Search albums…":"Search folders…"):"Search "+(video?"videos":"photos")+"…");
        String scope=partial()?"Selected media only · ":"";
        status.setText(scope+(albumMode&&group!=null?group+" · ":"")+(folderMode&&group==null?albums.size()+(albumMode?" albums":" folders"):shown.size()+(video?" videos":" photos"))+(all.isEmpty()?" · No media found":""));paintRenameAndRender();
    }
    class Tiles extends BaseAdapter {
        public int getCount(){return folderMode&&group==null?albums.size():shown.size();}
        public Object getItem(int pos){return folderMode&&group==null?albums.get(pos):shown.get(pos);}
        public long getItemId(int pos){return pos;}
        public View getView(int pos,View prior,ViewGroup parent){
            Cell cell=prior instanceof Cell?(Cell)prior:new Cell();
            boolean folders=folderMode&&group==null;Album album=folders?albums.get(pos):null;Item item=folders?album.cover:shown.get(pos);
            boolean highlighted=!folders&&item!=null&&renameSelected.contains(item.uri);
            cell.setBackground(a.round(highlighted?MainActivity.PRIMARY_CONTAINER:MainActivity.CARD,highlighted?MainActivity.ACCENT:MainActivity.BORDER,17));
            cell.title.setText(folders?album.name:(highlighted?"✓ ":"")+item.title);
            String sub=folders?album.count+(albumMode?" accessible items":" items"):(video?a.time(item.duration):item.folder);
            cell.sub.setText(sub+(!folders&&item!=null&&favorites.contains(item.uri.toString())?" · Favorite":""));
            cell.setContentDescription(cell.title.getText()+", "+cell.sub.getText()+(highlighted?", selected":""));cell.image.setImageDrawable(null);cell.image.setBackgroundColor(MainActivity.SECONDARY_CONTAINER);
            if(item==null){cell.image.setTag(null);cell.image.setImageResource(R.drawable.ic_action_album);return cell;}
            cell.image.setTag(item.uri.toString());String key=item.uri+"|"+item.modified;Bitmap cached=cache.get(key);
            if(cached!=null)cell.image.setImageBitmap(cached);
            else {
                final boolean isVideo=video;int g=generation;
                images.execute(()->{if(closed||!active||g!=generation)return;Bitmap bitmap=thumbnail(item,isVideo);if(bitmap==null)return;cache.put(key,bitmap);a.runOnUiThread(()->{if(!closed&&active&&g==generation&&item.uri.toString().equals(cell.image.getTag()))cell.image.setImageBitmap(bitmap);});});
            }
            return cell;
        }
    }
    class Cell extends LinearLayout {
        final ImageView image;final TextView title,sub;
        Cell(){super(a);setOrientation(VERTICAL);setBackground(a.round(MainActivity.CARD,MainActivity.BORDER,17));a.pad(this,5,5,5,7);
            image=new ImageView(a);image.setScaleType(ImageView.ScaleType.CENTER_CROP);image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);addView(image,new LinearLayout.LayoutParams(-1,a.dp(100)));
            title=a.text("",13,MainActivity.INK,true);title.setSingleLine(true);title.setEllipsize(TextUtils.TruncateAt.END);a.pad(title,3,4,3,0);addView(title);
            sub=a.text("",11,MainActivity.MUTED,false);sub.setSingleLine(true);sub.setEllipsize(TextUtils.TruncateAt.END);a.pad(sub,3,0,3,0);addView(sub);
        }
    }
    Bitmap thumbnail(Item i,boolean videos){
        try{if(Build.VERSION.SDK_INT>=29)return a.getContentResolver().loadThumbnail(i.uri,new Size(a.dp(140),a.dp(130)),null);
            long id=ContentUris.parseId(i.uri);return videos?MediaStore.Video.Thumbnails.getThumbnail(a.getContentResolver(),id,MediaStore.Video.Thumbnails.MINI_KIND,null):MediaStore.Images.Thumbnails.getThumbnail(a.getContentResolver(),id,MediaStore.Images.Thumbnails.MINI_KIND,null);
        }catch(Exception ignored){return null;}
    }
    Bitmap photo(Item i)throws Exception{
        int limit=Math.min(2120,Math.max(a.getResources().getDisplayMetrics().widthPixels,a.getResources().getDisplayMetrics().heightPixels)*2);
        if(Build.VERSION.SDK_INT>=28){
            return ImageDecoder.decodeBitmap(ImageDecoder.createSource(a.getContentResolver(),i.uri),(decoder,info,source)->{
                int max=Math.max(info.getSize().getWidth(),info.getSize().getHeight());if(max>limit)decoder.setTargetSampleSize(Math.max(1,(max+limit-1)/limit));decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            });
        }
        BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
        try(InputStream in=a.getContentResolver().openInputStream(i.uri)){BitmapFactory.decodeStream(in,null,opts);}
        opts.inSampleSize=1;while(Math.max(opts.outWidth,opts.outHeight)/opts.inSampleSize>limit)opts.inSampleSize*=2;opts.inJustDecodeBounds=false;
        try(InputStream in=a.getContentResolver().openInputStream(i.uri)){return BitmapFactory.decodeStream(in,null,opts);}
    }
    void details(Item i){
        final java.text.DateFormat date=java.text.DateFormat.getDateInstance();String message=i.title+"\nFolder: "+i.folder+"\nType: "+i.mime+"\nSize: "+android.text.format.Formatter.formatFileSize(a,i.size)+(i.width>0?"\nDimensions: "+i.width+" × "+i.height:"")+(i.modified>0?"\nModified: "+date.format(new Date(i.modified*1000L)):"")+(i.duration>0?"\nDuration: "+a.time(i.duration):"");
        new AlertDialog.Builder(a).setTitle("Media details").setMessage(message).setNegativeButton("Close",null).setPositiveButton("Share",(d,w)->share(i)).setNeutralButton(favorites.contains(i.uri.toString())?"Remove favorite":"Favorite",(d,w)->{toggleFavorite(i);render();}).show();
    }
    void share(Item item){Intent intent=new Intent(Intent.ACTION_SEND);intent.setType(item.mime);intent.putExtra(Intent.EXTRA_STREAM,item.uri);intent.setClipData(ClipData.newRawUri(item.title,item.uri));intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);try{a.startActivity(Intent.createChooser(intent,"Share media"));}catch(Exception e){Toast.makeText(a,"No sharing app available",Toast.LENGTH_SHORT).show();}}
    void toggleFavorite(Item i){if(!favorites.remove(i.uri.toString()))favorites.add(i.uri.toString());prefs.edit().putStringSet("favorites",new HashSet<>(favorites)).apply();}
    void startSlideshow(){if(video||current==null||shown.indexOf(current)<0)return;slideshow=true;if(slideButton!=null){slideButton.setText("Pause slideshow");a.iconState(slideButton,"pause");}slideHandler.removeCallbacks(slideTick);slideHandler.postDelayed(slideTick,4000);}
    void stopSlideshow(){slideshow=false;slideHandler.removeCallbacks(slideTick);if(slideButton!=null){slideButton.setText("Start slideshow");a.iconState(slideButton,"play");}}
    void pagePhoto(int delta,boolean automatic){
        if(a.bulkBusy()||video||current==null)return;int at=shown.indexOf(current),next=at+delta;if(at<0||next<0||next>=shown.size()){if(automatic)stopSlideshow();return;}
        boolean playing=slideshow;Item target=shown.get(next);open(target);if(playing)startSlideshow();
    }
    void open(Item i){
        closeViewer();current=i;final int g=++viewerGeneration;library.setVisibility(View.GONE);viewer.setVisibility(View.VISIBLE);
        LinearLayout top=a.row();Button back=a.icon("back","Back to library");back.setOnClickListener(v->{if(!a.bulkBusy())closeViewer();});top.addView(back,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));viewerTitle=a.text(i.title,15,MainActivity.INK,true);viewerTitle.setSingleLine(true);viewerTitle.setEllipsize(TextUtils.TruncateAt.END);a.pad(viewerTitle,6,0,5,0);top.addView(viewerTitle,new LinearLayout.LayoutParams(0,-2,1));Button info=a.icon("info","Media details");info.setOnClickListener(v->details(i));top.addView(info,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));viewer.addView(top);
        if(video){
            a.pauseMusicForVideo();movie=new FocusVideoView(a);fillVideo=false;playbackSpeed=1f;mediaPlayer=null;
            videoStage=new FrameLayout(a);videoStage.setBackgroundColor(Color.BLACK);videoStage.setClipChildren(true);videoStage.addView(movie,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));viewer.addView(videoStage,new LinearLayout.LayoutParams(-1,0,1));
            MediaController controller=new MediaController(a);movieController=controller;controller.setAnchorView(videoStage);movie.setMediaController(controller);
            final FocusVideoView target=movie;resumePos=prefs.getInt("video:"+i.uri,0);movieReady=false;
            LinearLayout tools=a.row();Button rewind=a.icon("rewind10","Seek backward 10 seconds"),forward=a.icon("forward10","Seek forward 10 seconds"),speed=a.chip("Speed 1×"),aspect=a.icon("fit","Fit video"),tracks=a.icon("tracks","Audio tracks");speedControl=speed;
            for(Button button:new Button[]{rewind,forward,speed,aspect,tracks}){button.setEnabled(false);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(button instanceof MaterialIconButton?a.dp(48):-2,a.dp(48));lp.setMargins(0,0,a.dp(2),0);tools.addView(button,lp);}
            HorizontalScrollView scroll=new HorizontalScrollView(a);scroll.setHorizontalScrollBarEnabled(false);scroll.addView(tools);viewer.addView(scroll,new LinearLayout.LayoutParams(-1,a.dp(50)));
            rewind.setOnClickListener(v->seekBy(-10000));forward.setOnClickListener(v->seekBy(10000));
            speed.setOnClickListener(v->chooseSpeed(speed));aspect.setOnClickListener(v->{fillVideo=!fillVideo;aspect.setText(fillVideo?"Fill video":"Fit video");a.iconState(aspect,fillVideo?"fill":"fit");updateAspect();});
            tracks.setOnClickListener(v->chooseTrack());
            movie.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->updateAspect());videoStage.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->updateAspect());
            movie.setOnPreparedListener(mp->{if(current!=i||g!=viewerGeneration)return;mediaPlayer=mp;movieReady=true;if(resumePos>0&&resumePos<mp.getDuration()-1500)target.seekTo(resumePos);for(Button button:new Button[]{rewind,forward,speed,aspect})button.setEnabled(true);tracks.setEnabled(audioTrackIndices().size()>1);if(foreground&&active)target.start();});
            movie.setOnCompletionListener(mp->{if(current==i){target.releaseFocus();prefs.edit().remove("video:"+i.uri).apply();}});
            movie.setOnErrorListener((mp,what,extra)->{target.releaseFocus();if(current==i)Toast.makeText(a,"Cannot play this video on this device (unsupported codec/container or damaged file).",Toast.LENGTH_LONG).show();return false;});
            movie.setVideoURI(i.uri);
        }else{
            final ZoomImage image=new ZoomImage(a,delta->pagePhoto(delta,false));image.setContentDescription(i.title+", pinch to zoom");image.setBackgroundColor(Color.BLACK);viewer.addView(image,new LinearLayout.LayoutParams(-1,0,1));images.execute(()->{try{Bitmap b=photo(i);a.runOnUiThread(()->{if(g==viewerGeneration&&current==i)image.setPhoto(b);});}catch(Exception e){a.runOnUiThread(()->{if(g==viewerGeneration&&current==i)Toast.makeText(a,"Cannot open this photo. Check file access or device image-format support.",Toast.LENGTH_LONG).show();});}});
        }
        LinearLayout actions=a.row();actions.setGravity(Gravity.CENTER);Button prev=a.icon("previous","Previous file"),next=a.icon("next","Next file"),fav=a.icon("heart",favorites.contains(i.uri.toString())?"Remove from favorites":"Add to favorites"),share=a.icon("share","Share file");fav.setSelected(favorites.contains(i.uri.toString()));int at=shown.indexOf(i);prev.setEnabled(at>0);next.setEnabled(at>=0&&at<shown.size()-1);
        prev.setOnClickListener(v->{if(!a.bulkBusy()&&at>0&&at-1<shown.size())open(shown.get(at-1));});next.setOnClickListener(v->{if(!a.bulkBusy()&&at>=0&&at+1<shown.size())open(shown.get(at+1));});
        fav.setOnClickListener(v->{toggleFavorite(i);fav.setText(favorites.contains(i.uri.toString())?"Remove from favorites":"Add to favorites");fav.setSelected(favorites.contains(i.uri.toString()));});share.setOnClickListener(v->share(i));
        for(Button x:new Button[]{prev,next,fav,share})actions.addView(x,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
        LinearLayout editTools=actions;
        if(!video){slideButton=a.icon("play","Start slideshow");slideButton.setEnabled(shown.indexOf(i)>=0&&shown.size()>1);slideButton.setOnClickListener(v->{if(slideshow)stopSlideshow();else startSlideshow();});editTools.addView(slideButton,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
            Button crop=a.icon("crop","Edit photo: crop, rotate, flip, resize");crop.setOnClickListener(v->{if(a.bulkBusy()){Toast.makeText(a,"Another media operation is running",Toast.LENGTH_SHORT).show();return;}stopSlideshow();new PhotoEditor(a,i.uri,i.title).open();});editTools.addView(crop,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));}
        Button rename=a.icon("rename","Rename file");rename.setOnClickListener(v->rename(i));editTools.addView(rename,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
        if(video){Button pip=a.icon("pip","Picture-in-picture mini player");pip.setEnabled(a.supportsPip());pip.setOnClickListener(v->{if(movieReady&&movie!=null&&mediaPlayer!=null){Rect bounds=new Rect();videoStage.getGlobalVisibleRect(bounds);a.enterVideoPip(mediaPlayer.getVideoWidth(),mediaPlayer.getVideoHeight(),bounds);}else Toast.makeText(a,"Video is not ready",Toast.LENGTH_SHORT).show();});editTools.addView(pip,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
            Button extract=a.icon("extract","Extract MP3");extract.setOnClickListener(v->a.extractVideoAudio(i.uri,i.title));editTools.addView(extract,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
            Button trim=a.icon("trim","Quick video trim");trim.setOnClickListener(v->{if(a.bulkBusy()){Toast.makeText(a,"Another media operation is running",Toast.LENGTH_SHORT).show();return;}if(movieReady&&movie!=null){pauseVideo();new QuickVideoTrim(a,i.uri,i.title,movie.getDuration()).open();}else Toast.makeText(a,"Video is not ready",Toast.LENGTH_SHORT).show();});editTools.addView(trim,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));}
        Button delete=a.icon("delete",video?"Delete video":"Delete photo");delete.setTextColor(MainActivity.DANGER);delete.setOnClickListener(v->confirmDelete(Collections.singletonList(i)));editTools.addView(delete,new LinearLayout.LayoutParams(a.dp(48),a.dp(48)));
        HorizontalScrollView bottomTools=new HorizontalScrollView(a);bottomTools.setFillViewport(true);bottomTools.setHorizontalScrollBarEnabled(false);bottomTools.addView(editTools);viewer.addView(bottomTools,new LinearLayout.LayoutParams(-1,a.dp(48)));
    }
    void seekBy(int millis){if(movieReady&&movie!=null){int p=Math.max(0,Math.min(movie.getDuration(),movie.getCurrentPosition()+millis));movie.seekTo(p);}}
    void updateAspect(){if(movie==null||videoStage==null||movie.getWidth()==0||movie.getHeight()==0)return;float scale=fillVideo?Math.max((float)videoStage.getWidth()/movie.getWidth(),(float)videoStage.getHeight()/movie.getHeight()):1f;movie.setScaleX(Math.max(1f,scale));movie.setScaleY(Math.max(1f,scale));}
    void chooseSpeed(Button button){
        final float[] rates={0.5f,0.75f,1f,1.25f,1.5f,2f};String[] names={"0.5×","0.75×","1×","1.25×","1.5×","2×"};int selected=2;for(int i=0;i<rates.length;i++)if(rates[i]==playbackSpeed)selected=i;
        new AlertDialog.Builder(a).setTitle("Playback speed").setSingleChoiceItems(names,selected,(d,which)->{
            if(movieReady&&movie!=null&&mediaPlayer!=null){if(movie.isPlaying()){try{PlaybackParams params=mediaPlayer.getPlaybackParams();params.setSpeed(rates[which]);mediaPlayer.setPlaybackParams(params);playbackSpeed=rates[which];button.setText("Speed "+names[which]);}catch(Exception e){Toast.makeText(a,"Speed is unavailable for this decoder.",Toast.LENGTH_SHORT).show();}}else{playbackSpeed=rates[which];button.setText("Speed "+names[which]);}}d.dismiss();
        }).setNegativeButton("Cancel",null).show();
    }
    ArrayList<Integer> audioTrackIndices(){ArrayList<Integer> list=new ArrayList<>();try{if(mediaPlayer!=null){MediaPlayer.TrackInfo[] tracks=mediaPlayer.getTrackInfo();for(int i=0;i<tracks.length;i++)if(tracks[i].getTrackType()==MediaPlayer.TrackInfo.MEDIA_TRACK_TYPE_AUDIO)list.add(i);}}catch(Exception ignored){}return list;}
    void chooseTrack(){
        if(!movieReady||mediaPlayer==null)return;ArrayList<Integer> indices=audioTrackIndices();if(indices.size()<2)return;
        try{MediaPlayer.TrackInfo[] tracks=mediaPlayer.getTrackInfo();String[] labels=new String[indices.size()];int selected=indices.indexOf(mediaPlayer.getSelectedTrack(MediaPlayer.TrackInfo.MEDIA_TRACK_TYPE_AUDIO));for(int n=0;n<labels.length;n++){String lang=tracks[indices.get(n)].getLanguage();labels[n]="Audio "+(n+1)+(lang==null||lang.equals("und")?"":" · "+lang);}
            new AlertDialog.Builder(a).setTitle("Audio track").setSingleChoiceItems(labels,selected,(d,which)->{try{if(mediaPlayer!=null)mediaPlayer.selectTrack(indices.get(which));}catch(Exception e){Toast.makeText(a,"Could not change audio track.",Toast.LENGTH_SHORT).show();}d.dismiss();}).setNegativeButton("Cancel",null).show();
        }catch(Exception e){Toast.makeText(a,"Audio tracks unavailable.",Toast.LENGTH_SHORT).show();}
    }
    /** Video and music never deliberately compete for the same audio focus. */
    final class FocusVideoView extends VideoView {
        final AudioManager audio;final AudioFocusRequest request;boolean focused;
        FocusVideoView(Context c){super(c);setAudioFocusRequest(AudioManager.AUDIOFOCUS_NONE);audio=(AudioManager)c.getSystemService(Context.AUDIO_SERVICE);
            request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MOVIE).build()).setWillPauseWhenDucked(true).setOnAudioFocusChangeListener(change->{if(change==AudioManager.AUDIOFOCUS_LOSS||change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT||change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK){if(movie==this){saveVideo();pause();}}},new Handler(Looper.getMainLooper())).build();}
        @Override public void start(){if(!active||!foreground)return;a.pauseMusicForVideo();if(!focused){focused=audio.requestAudioFocus(request)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;if(!focused){Toast.makeText(a,"Audio is in use by another app.",Toast.LENGTH_SHORT).show();return;}}super.start();if(mediaPlayer!=null&&movieReady){try{PlaybackParams params=mediaPlayer.getPlaybackParams();if(params.getSpeed()!=playbackSpeed){params.setSpeed(playbackSpeed);mediaPlayer.setPlaybackParams(params);}}catch(Exception e){playbackSpeed=1f;if(speedControl!=null)speedControl.setText("Speed 1×");Toast.makeText(a,"Speed is unavailable for this decoder.",Toast.LENGTH_SHORT).show();}}}
        @Override public void pause(){super.pause();releaseFocus();}
        @Override public void stopPlayback(){super.stopPlayback();releaseFocus();}
        void releaseFocus(){if(focused){focused=false;audio.abandonAudioFocusRequest(request);}}
    }
    void saveVideo(){if(current!=null&&movie!=null&&movieReady){try{int duration=movie.getDuration(),pos=movie.getCurrentPosition();if(pos>0&&pos<duration-1500)prefs.edit().putInt("video:"+current.uri,pos).apply();else prefs.edit().remove("video:"+current.uri).apply();}catch(Exception ignored){}}}
    void pipUi(boolean compact){
        if(compact){if(movieController!=null)movieController.hide();pipVisibility.clear();for(int n=0;n<viewer.getChildCount();n++){View child=viewer.getChildAt(n);if(child!=videoStage){pipVisibility.put(child,child.getVisibility());child.setVisibility(View.GONE);}}}
        else{for(Map.Entry<View,Integer> e:pipVisibility.entrySet())e.getKey().setVisibility(e.getValue());pipVisibility.clear();}
    }
    void closeViewer(){
        viewerGeneration++;stopSlideshow();slideButton=null;saveVideo();if(movie!=null){movie.stopPlayback();movie=null;}movieReady=false;mediaPlayer=null;videoStage=null;movieController=null;pipVisibility.clear();speedControl=null;current=null;manualItem=false;viewer.removeAllViews();viewer.setVisibility(View.GONE);library.setVisibility(View.VISIBLE);if(active)render();
    }
    boolean mediaItem(Item i){return MediaStore.AUTHORITY.equals(i.uri.getAuthority());}
    boolean hasDocumentWrite(Item i){return a.checkUriPermission(i.uri,android.os.Process.myPid(),android.os.Process.myUid(),Intent.FLAG_GRANT_WRITE_URI_PERMISSION)==PackageManager.PERMISSION_GRANTED;}
    void rename(Item item){
        if(a.bulkBusy()){Toast.makeText(a,"Another media operation is running",Toast.LENGTH_SHORT).show();return;}
        if(!mediaItem(item)&&!hasDocumentWrite(item)){Toast.makeText(a,"This selected document is read-only. Browse its indexed file to rename it.",Toast.LENGTH_LONG).show();return;}
        int dot=item.title.lastIndexOf('.');String stem=dot>0?item.title.substring(0,dot):item.title;String ext=dot>0?item.title.substring(dot):"";
        EditText input=new EditText(a);input.setSingleLine(true);input.setText(stem);input.selectAll();input.setHint("File name without "+ext);
        AlertDialog dlg=new AlertDialog.Builder(a).setTitle("Rename file "+ext).setView(input).setNegativeButton("Cancel",null).setPositiveButton("Rename",null).create();
        dlg.setOnShowListener(v->dlg.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(w->{String base=input.getText().toString().trim();
            if(!VisualNames.validStem(base)){input.setError("Enter a normal file name without slashes or special path characters");return;}
            String name=base+ext;if(name.equals(item.title)){dlg.dismiss();return;}dlg.dismiss();stopSlideshow();a.requestWrite(Collections.singletonList(item.uri),()->performRename(item,name));}));
        dlg.show();
    }
    boolean nameCollision(Item item,String wanted)throws Exception{
        if(!mediaItem(item))return false;int bar=item.group.indexOf('|');if(bar<0)return false;String volume=item.group.substring(0,bar),key=item.group.substring(bar+1);
        Uri collection=item.mime.startsWith("video/")?MediaStore.Video.Media.getContentUri(volume):MediaStore.Images.Media.getContentUri(volume);
        String field=Build.VERSION.SDK_INT>=29?"relative_path":"bucket_id";
        try(Cursor c=a.getContentResolver().query(collection,new String[]{"_id","_display_name"},field+" = ?",new String[]{key},null)){
            if(c!=null)while(c.moveToNext())if(c.getLong(0)!=ContentUris.parseId(item.uri)&&wanted.equalsIgnoreCase(c.getString(1)))return true;
        }catch(IllegalArgumentException ignored){/* provider still enforces its own collision rules */}
        return false;
    }
    void performRename(Item item,String wanted){
        stopSlideshow();pauseVideo();a.setBusy(true,"Renaming local media…");final boolean wasVideo=video;
        scanner.submit(()->{
            Uri newUri=null;String actual=null,error=null;boolean verified=false;
            try{if(nameCollision(item,wanted))throw new java.io.IOException("A file with that name already exists in this folder");
                TagTransactions transactions=new TagTransactions(a);byte[] hash=transactions.hashUri(item.uri);
                if(mediaItem(item)){ContentValues cv=new ContentValues();cv.put(MediaStore.MediaColumns.DISPLAY_NAME,wanted);if(a.getContentResolver().update(item.uri,cv,null,null)<=0)throw new java.io.IOException("Provider declined rename");newUri=item.uri;}
                else{newUri=android.provider.DocumentsContract.renameDocument(a.getContentResolver(),item.uri,wanted);if(newUri==null)throw new java.io.IOException("Provider declined rename");}
                verified=Arrays.equals(hash,transactions.hashUri(newUri));
                try(Cursor c=a.getContentResolver().query(newUri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){if(c!=null&&c.moveToFirst())actual=c.getString(0);}
                if(!verified)error="File changed externally during rename; review it before editing";
            }catch(Exception e){error=e.getMessage();}
            final Uri changed=newUri;final String name=actual,problem=error;final boolean bytesSame=verified;
            a.runOnUiThread(()->{a.setBusy(false,"");if(changed!=null){if(!changed.equals(item.uri)){photoAlbums.remap(item.uri.toString(),changed.toString());videoAlbums.remap(item.uri.toString(),changed.toString());saveBothAlbums();if(favorites.remove(item.uri.toString()))favorites.add(changed.toString());int resume=prefs.getInt("video:"+item.uri,0);prefs.edit().remove("video:"+item.uri).putInt("video:"+changed,resume).putStringSet("favorites",new HashSet<>(favorites)).apply();}if(active&&video==wasVideo){closeViewer();refresh(false);}}
                a.showReport("Rename report",Collections.singletonList(changed==null?"Not renamed: "+problem:"Renamed to "+(name==null?wanted:name)+(bytesSame?" — file bytes verified unchanged": " — byte verification unavailable or different")+(problem==null?"":"; "+problem)));});
        });
    }
    void confirmDelete(List<Item> items){
        if(a.bulkBusy()||deletePending!=null||items.isEmpty())return;stopSlideshow();
        ArrayList<Item> targets=new ArrayList<>();for(Item item:items){if(!mediaItem(item)&&!hasDocumentWrite(item)){a.showReport("Deletion not started",Collections.singletonList("A selected document is read-only. Browse its indexed file to delete it."));return;}targets.add(item);}
        boolean allMedia=true;for(Item item:targets)allMedia&=mediaItem(item);
        final boolean trash=allMedia&&Build.VERSION.SDK_INT>=30;
        final String kind=video?"video":"photo",plural=targets.size()==1?kind:kind+"s";
        StringBuilder picked=new StringBuilder();for(int n=0;n<Math.min(8,targets.size());n++)picked.append("• ").append(targets.get(n).title).append("\n");
        if(targets.size()>8)picked.append("and ").append(targets.size()-8).append(" more selected items\n");
        final String selectionDescription=picked.toString();
        final DeleteBatch batch=new DeleteBatch(targets,shown,video,trash);
        new AlertDialog.Builder(a).setTitle((trash?"Move ":"Permanently delete ")+targets.size()+" "+plural+(trash?" to Trash?":"?"))
            .setMessage(selectionDescription+(trash?"Android Trash may allow restoration.":"This deletes actual files. It cannot be undone here."))
            .setNegativeButton("Cancel",null).setPositiveButton(trash?"Move to Trash":"Delete",(d,w)->{
                if(a.bulkBusy()||deletePending!=null)return;pauseVideo();
                if(trash){try{deletePending=batch;a.setBusy(true,"Waiting for Android Trash confirmation…");ArrayList<Uri> uris=new ArrayList<>();for(Item item:batch.items)uris.add(item.uri);android.app.PendingIntent request=MediaStore.createTrashRequest(a.getContentResolver(),uris,true);a.startIntentSenderForResult(request.getIntentSender(),MainActivity.VISUAL_TRASH,null,0,0,0);}catch(Exception e){deletePending=null;a.setBusy(false,"");a.showReport("Deletion not started",Collections.singletonList(String.valueOf(e.getMessage())));}}
                else if(Build.VERSION.SDK_INT<=28&&allMediaFor(batch)){ArrayList<Uri> uris=new ArrayList<>();for(Item i:batch.items)uris.add(i.uri);a.requestWrite(uris,()->beginPermanent(batch));}
                else beginPermanent(batch);
            }).show();
    }
    boolean allMediaFor(DeleteBatch batch){for(Item item:batch.items)if(!mediaItem(item))return false;return true;}
    void beginPermanent(DeleteBatch batch){deletePending=batch;a.setBusy(true,"Deleting selected local media…");continuePermanent(batch);}
    void mutationResult(int request,int result){
        final DeleteBatch batch=deletePending;if(batch==null)return;
        if(request==MainActivity.VISUAL_TRASH){
            if(result!=android.app.Activity.RESULT_OK){deletePending=null;a.setBusy(false,"");Toast.makeText(a,"Selected media unchanged.",Toast.LENGTH_SHORT).show();return;}
            a.setBusy(true,"Checking Android Trash result…");scanner.submit(()->{
                for(Item item:batch.items){try{
                    android.os.Bundle args=new android.os.Bundle();args.putInt(MediaStore.QUERY_ARG_MATCH_TRASHED,MediaStore.MATCH_INCLUDE);
                    try(Cursor c=a.getContentResolver().query(item.uri,new String[]{"is_trashed"},args,null)){
                        if(c!=null&&c.moveToFirst()&&c.getInt(0)==1){batch.removed.add(item.uri);batch.report.add("Moved to Trash: "+item.title);}
                        else batch.report.add("Trash result not verified: "+item.title);
                    }
                }catch(Exception e){batch.report.add("Trash result not verified: "+item.title+" — "+String.valueOf(e.getMessage()));}}
                // Some providers hide trashed rows even with MATCH_INCLUDE. Requery the
                // accessible non-trashed library to keep paging safe without claiming success.
                try{HashSet<Uri> present=new HashSet<>();for(Item item:query(batch.wasVideo))present.add(item.uri);for(Item item:batch.items)if(!present.contains(item.uri))batch.unavailable.add(item.uri);}catch(Exception ignored){}
                a.runOnUiThread(()->finishVisualDeletion(batch));
            });
        }else if(request==MainActivity.VISUAL_DELETE_APPROVAL){
            if(result!=android.app.Activity.RESULT_OK){Item skipped=batch.items.get(batch.index++);batch.report.add("Not deleted (permission denied): "+skipped.title);batch.retried=false;}
            else batch.retried=true;
            continuePermanent(batch);
        }
    }
    void continuePermanent(DeleteBatch batch){
        scanner.submit(()->{
            while(batch.index<batch.items.size()){
                Item item=batch.items.get(batch.index);a.workProgress("Deleting "+(batch.index+1)+" / "+batch.items.size()+"…");
                try{
                    boolean ok=mediaItem(item)?a.getContentResolver().delete(item.uri,null,null)>0:android.provider.DocumentsContract.deleteDocument(a.getContentResolver(),item.uri);
                    if(!ok)throw new java.io.IOException("Provider declined deletion");
                    batch.removed.add(item.uri);batch.report.add("Deleted: "+item.title);
                }catch(Exception e){
                    if(Build.VERSION.SDK_INT==29&&e instanceof android.app.RecoverableSecurityException&&!batch.retried){
                        android.app.PendingIntent approval=((android.app.RecoverableSecurityException)e).getUserAction().getActionIntent();
                        a.runOnUiThread(()->{try{a.startIntentSenderForResult(approval.getIntentSender(),MainActivity.VISUAL_DELETE_APPROVAL,null,0,0,0);}catch(Exception failure){batch.report.add("Not deleted: "+item.title+" — "+String.valueOf(failure.getMessage()));batch.index++;batch.retried=false;continuePermanent(batch);}});return;
                    }
                    batch.report.add("Not deleted: "+item.title+" — "+String.valueOf(e.getMessage()));
                }
                batch.index++;batch.retried=false;
            }
            a.runOnUiThread(()->finishVisualDeletion(batch));
        });
    }
    void finishVisualDeletion(DeleteBatch batch){
        if(deletePending!=batch)return;deletePending=null;a.setBusy(false,"");
        batch.unavailable.addAll(batch.removed);renameSelected.removeAll(batch.unavailable);if(renameSelected.isEmpty())selectingRename=false;
        if(!batch.trash)for(Uri uri:batch.removed){favorites.remove(uri.toString());photoAlbums.removeMedia(uri.toString());videoAlbums.removeMedia(uri.toString());prefs.edit().remove("video:"+uri).apply();}if(!batch.trash)saveBothAlbums();
        if(!batch.trash)prefs.edit().putStringSet("favorites",new HashSet<>(favorites)).apply();
        if(active&&video==batch.wasVideo){
            all.removeIf(i->batch.unavailable.contains(i.uri));render();
            if(current!=null&&batch.unavailable.contains(current.uri)){
                HashSet<Uri> notVisible=new HashSet<>(batch.before);for(Item item:shown)notVisible.remove(item.uri);notVisible.addAll(batch.unavailable);
                Uri successor=MediaPreferenceState.successor(batch.before,current.uri,notVisible);
                Item target=null;for(Item item:shown)if(item.uri.equals(successor)){target=item;break;}
                if(target!=null&&!video)open(target);else closeViewer();
            }
            paintRenameAndRender();
        }
        if(batch.items.size()==1&&batch.removed.size()==1)Toast.makeText(a,batch.trash?"Moved to Trash.":"Deleted.",Toast.LENGTH_SHORT).show();
        else a.showReport((batch.trash?"Moved to Trash ":"Deleted ")+batch.removed.size()+" of "+batch.items.size(),batch.report);
        if(active&&current==null)refresh(false);
    }
    static final class ZoomImage extends ImageView {
        final Matrix matrix=new Matrix();final ScaleGestureDetector scaleGesture;final GestureDetector tapGesture;final java.util.function.IntConsumer swipe;
        float fit=1,zoom=1,dx,dy,lastX,lastY,downX,downY;boolean multiTouch,startedFit;Bitmap photo;
        ZoomImage(Context c,java.util.function.IntConsumer paging){super(c);swipe=paging;setScaleType(ScaleType.MATRIX);scaleGesture=new ScaleGestureDetector(c,new ScaleGestureDetector.SimpleOnScaleGestureListener(){@Override public boolean onScale(ScaleGestureDetector g){float next=Math.max(1,Math.min(5,zoom*g.getScaleFactor()));float factor=next/zoom;dx=g.getFocusX()-(g.getFocusX()-dx)*factor;dy=g.getFocusY()-(g.getFocusY()-dy)*factor;zoom=next;position();return true;}});
            tapGesture=new GestureDetector(c,new GestureDetector.SimpleOnGestureListener(){@Override public boolean onDown(android.view.MotionEvent e){return true;}@Override public boolean onDoubleTap(android.view.MotionEvent e){if(zoom>1){reset();}else{zoom=2.5f;dx=e.getX()-(e.getX()-dx)*zoom;dy=e.getY()-(e.getY()-dy)*zoom;position();}return true;}});}
        void setPhoto(Bitmap b){photo=b;setImageBitmap(b);reset();}
        @Override protected void onSizeChanged(int w,int h,int ow,int oh){super.onSizeChanged(w,h,ow,oh);reset();}
        void reset(){if(photo==null||getWidth()==0||getHeight()==0)return;fit=Math.min((float)getWidth()/photo.getWidth(),(float)getHeight()/photo.getHeight());zoom=1;dx=(getWidth()-photo.getWidth()*fit)/2;dy=(getHeight()-photo.getHeight()*fit)/2;position();}
        void position(){if(photo==null)return;float ww=photo.getWidth()*fit*zoom,hh=photo.getHeight()*fit*zoom;dx=ww<=getWidth()?(getWidth()-ww)/2:Math.max(getWidth()-ww,Math.min(0,dx));dy=hh<=getHeight()?(getHeight()-hh)/2:Math.max(getHeight()-hh,Math.min(0,dy));matrix.setScale(fit*zoom,fit*zoom);matrix.postTranslate(dx,dy);setImageMatrix(matrix);}
        @Override public boolean onTouchEvent(android.view.MotionEvent e){
            int action=e.getActionMasked();
            if(action==MotionEvent.ACTION_DOWN){downX=e.getX();downY=e.getY();lastX=downX;lastY=downY;multiTouch=false;startedFit=zoom<=1.04f;}
            if(e.getPointerCount()>1||scaleGesture.isInProgress())multiTouch=true;
            scaleGesture.onTouchEvent(e);tapGesture.onTouchEvent(e);
            if(action==MotionEvent.ACTION_MOVE&&e.getPointerCount()==1&&!scaleGesture.isInProgress()&&zoom>1.04f){dx+=e.getX()-lastX;dy+=e.getY()-lastY;position();}
            lastX=e.getX();lastY=e.getY();
            if(action==MotionEvent.ACTION_UP){float x=e.getX()-downX,y=e.getY()-downY;float threshold=Math.max(getWidth()*0.16f,56*getResources().getDisplayMetrics().density);
                if(startedFit&&!multiTouch&&zoom<=1.04f&&Math.abs(x)>threshold&&Math.abs(x)>1.5f*Math.abs(y)){swipe.accept(x<0?1:-1);}else performClick();}
            return true;
        }
        @Override public boolean performClick(){super.performClick();return true;}
    }
}
