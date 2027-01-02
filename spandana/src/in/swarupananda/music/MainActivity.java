package in.swarupananda.music;

import android.app.*;
import android.content.*;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.content.pm.PackageManager;
import android.text.*;
import android.view.*;
import android.widget.*;
import java.util.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    static final int MEDIA_PERM=21,CREATE_AUDIO=24,WRITE_APPROVAL=25,DELETE_APPROVAL=26,LEGACY_WRITE=27,EDIT_LOCATION=28,VISUAL_PERM=29,EDIT_ACCESS_SETTINGS=30,REPAIR_PICK=31,REPAIR_FOLDER=32,VISUAL_OPEN=33,VISUAL_TRASH=34,VISUAL_DELETE_APPROVAL=35,VISUAL_SAVE=36,LYRIC_PICK=37,VIDEO_SAVE=38,VIDEO_AUDIO_SAVE=39,BATCH_MP3_FOLDER=40;
    QuickVideoTrim pendingVideoTrim;private VideoAudioExtract.Prepared pendingVideoAudio;private BatchMp3 pendingBatchMp3;private boolean pipRequested,pipUiHidden,resumed;
    private final Map<View,Integer> pipShellVisibility=new LinkedHashMap<>();
    private SongStore.Song pendingLyricSong;private boolean pendingLyricWritable;
    PhotoEditor pendingPhoto;
    // Website site-theme.css Material 3 roles (light).
    static final int BG=0xfff8faf6,CARD=0xffffffff,INK=0xff18231e,MUTED=0xff46564d,ACCENT=0xff285e52,BORDER=0xffc6d2c8,DANGER=0xffa52b30,PRIMARY_CONTAINER=0xffbcebdd,ON_PRIMARY_CONTAINER=0xff06382d,SECONDARY_CONTAINER=0xffd1e8df,SURFACE_LOW=0xfff2f6f0;
    private AppUpdater updater;private SongStore store;private TagTransactions tags;private PlaybackService playback;private boolean bound,busy,tagSaving,spinnerUpdating,dragging;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final LinkedHashSet<String> selected=new LinkedHashSet<>();
    private List<SongStore.Song> visible=new ArrayList<>();
    private String currentList=null;private SongAdapter adapter;private int ratingFilter=MediaPreferenceState.NONE;private Button likeButton,dislikeButton,ratingFilterButton;
    private LinearLayout shell,root,selectionBar;private VisualLibrary visual;private Button[] tabs;private Button accessButton;private int tab;private Spinner playlists;private EditText search;private TextView status,selectionCount,nowTitle,nowArtist,elapsed,total,playButton,shuffleButton,repeatButton;private SeekBar seek;
    private Button refreshButton,folderBack,sort,editTags,addList,remove,restore,audioTools,fileTools,selectAllButton,clearButton;private BackgroundWork workUi;private ListView tracks;
    private int sortMode=0;private long seenRevision=-1;private AudioProcessor.Job pendingAudio;
    private String activeFolder=null;private final ArrayList<FolderRow> folders=new ArrayList<>();
    private Runnable pendingWrite;private ArrayList<Uri> writeUris=new ArrayList<>();private int writeIndex;
    private ArrayList<SongStore.Song> pendingDelete;private RepairProcessor.Result pendingRepair;
    static final class FolderRow {String key,name,device;int count;FolderRow(String k,String n,String d){key=k;name=n;device=d;}}
    boolean folderRoot(){return currentList==null&&sortMode==3&&activeFolder==null;}
    String folderKey(SongStore.Song s){return FolderNames.key(s.volume+"|"+s.device,s.folder);}
    private LinearLayout chapterPanel,chapterRows;private ScrollView chapterScroll;private TextView chapterTitle,chapterToggle;
    private String chapterSongId=null;private List<Mp3Chapters.Chapter> shownChapters=Collections.emptyList();private int highlightedChapter=-1;private boolean chapterExpanded=true;private final HashSet<String> chapterReads=new HashSet<>();
    private final Runnable tick=new Runnable(){@Override public void run(){refreshPlayer();ui.postDelayed(this,400);}};
    private final ServiceConnection connection=new ServiceConnection(){
        @Override public void onServiceConnected(ComponentName n,IBinder b){playback=((PlaybackService.LocalBinder)b).get();bound=true;refreshPlayer();}
        @Override public void onServiceDisconnected(ComponentName n){bound=false;playback=null;}
    };
    @Override public void onCreate(Bundle state){
        super.onCreate(state);pendingBatchMp3=BatchMp3.restore(state);if(state!=null)pendingVideoAudio=VideoAudioExtract.restore(this,state.getString("extract-source"),state.getString("extract-name"),state.getString("extract-file"));store=SongStore.get(this);tags=new TagTransactions(getApplicationContext());sortMode=getPreferences(MODE_PRIVATE).getInt("home-sort",0);
        getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        updater=new AppUpdater(this);buildUI();refreshPlaylists();refreshSongs();refreshRecovery();
        bindService(new Intent(this,PlaybackService.class),connection,BIND_AUTO_CREATE);
        ui.post(tick);
        if(pendingVideoAudio==null&&pendingBatchMp3==null)scanOrRequest(true);
    }
    @Override public void onResume(){super.onResume();resumed=true;pipRequested=false;paintAccess();if(visual!=null&&tab!=0)visual.resume();}
    @Override public void onPause(){resumed=false;if(workUi!=null)workUi.hide();if(visual!=null&&!pipRequested&&!isInPictureInPictureMode())visual.pause();super.onPause();}
    @Override protected void onStop(){if(visual!=null&&!isInPictureInPictureMode())visual.pause();super.onStop();}
    boolean supportsPip(){return getPackageManager().hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE);}
    void enterVideoPip(int w,int h,android.graphics.Rect bounds){
        if(!supportsPip()||busy||tab!=1||visual==null||w<=0||h<=0)return;
        float ratio=(float)w/h;android.util.Rational aspect=ratio>2.39f||ratio<1/2.39f?new android.util.Rational(16,9):new android.util.Rational(w,h);
        try{pipRequested=true;setPipUi(true);android.app.PictureInPictureParams.Builder params=new android.app.PictureInPictureParams.Builder().setAspectRatio(aspect);if(bounds!=null&&!bounds.isEmpty())params.setSourceRectHint(bounds);
            if(!enterPictureInPictureMode(params.build())){pipRequested=false;setPipUi(false);Toast.makeText(this,"Picture-in-picture unavailable",Toast.LENGTH_SHORT).show();}
        }catch(Exception e){pipRequested=false;setPipUi(false);Toast.makeText(this,"Picture-in-picture unavailable: "+e.getMessage(),Toast.LENGTH_LONG).show();}
    }
    @Override public void onPictureInPictureModeChanged(boolean inPip,android.content.res.Configuration config){
        super.onPictureInPictureModeChanged(inPip,config);pipRequested=false;setPipUi(inPip);
        if(!inPip&&!resumed&&visual!=null)visual.pause();
    }
    void setPipUi(boolean compact){
        if(visual==null||pipUiHidden==compact)return;pipUiHidden=compact;
        if(compact){pipShellVisibility.clear();for(int n=0;n<shell.getChildCount();n++){View child=shell.getChildAt(n);if(child!=visual.view){pipShellVisibility.put(child,child.getVisibility());child.setVisibility(View.GONE);}}shell.setPadding(0,0,0,0);}
        else{for(Map.Entry<View,Integer> e:pipShellVisibility.entrySet())e.getKey().setVisibility(e.getValue());pipShellVisibility.clear();pad(shell,10,6,10,6);}
        visual.pipUi(compact);
    }
    @Override protected void onSaveInstanceState(Bundle state){
        if(pendingVideoAudio!=null){state.putString("extract-source",pendingVideoAudio.source.toString());state.putString("extract-name",pendingVideoAudio.name);state.putString("extract-file",pendingVideoAudio.output.getAbsolutePath());}
        if(pendingBatchMp3!=null)pendingBatchMp3.saveState(state);
        super.onSaveInstanceState(state);
    }
    @Override public void onDestroy(){if(updater!=null)updater.close();if(workUi!=null)workUi.dispose();if(pendingVideoAudio!=null&&isFinishing()){pendingVideoAudio.cleanup();pendingVideoAudio=null;}if(visual!=null)visual.close();if(pendingRepair!=null&&!busy)pendingRepair.cleanup();ui.removeCallbacksAndMessages(null);if(bound)try{unbindService(connection);}catch(Exception ignored){}worker.shutdown();super.onDestroy();}
    @Override public void onBackPressed(){if(busy){if(workUi!=null)workUi.show();return;}if(tab!=0){if(visual!=null&&visual.back())return;selectTab(0,false);return;}if(currentList==null&&sortMode==3&&activeFolder!=null){activeFolder=null;selected.clear();search.setText("");refreshSongs();return;}super.onBackPressed();}
    int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    TextView text(String value,int size,int color,boolean bold){TextView v=new TextView(this);v.setText(value);v.setTextSize(size);v.setTextColor(color);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;}
    LinearLayout column(){LinearLayout v=new LinearLayout(this);v.setOrientation(LinearLayout.VERTICAL);return v;}
    LinearLayout row(){LinearLayout v=new LinearLayout(this);v.setOrientation(LinearLayout.HORIZONTAL);v.setGravity(Gravity.CENTER_VERTICAL);return v;}
    GradientDrawable round(int fill,int stroke,int radius){GradientDrawable d=new GradientDrawable();d.setColor(fill);d.setCornerRadius(dp(radius));if(stroke!=0)d.setStroke(dp(1),stroke);return d;}
    void pad(View v,int a,int b,int c,int d){v.setPadding(dp(a),dp(b),dp(c),dp(d));}
    Button chip(String label){Button b=new Button(this);b.setText(label);b.setTextColor(ACCENT);b.setTextSize(13);b.setAllCaps(false);b.setMinHeight(dp(42));b.setMinimumHeight(dp(42));b.setMinWidth(dp(44));pad(b,12,4,12,4);b.setBackground(round(SURFACE_LOW,BORDER,20));return b;}
    MaterialIconButton icon(String glyph,String label){MaterialIconButton b=new MaterialIconButton(this,glyph,label,false);b.setBackground(round(SURFACE_LOW,0,24));return b;}
    MaterialIconButton navIcon(String glyph,String label){MaterialIconButton b=new MaterialIconButton(this,glyph,label,true);b.setBackground(round(SURFACE_LOW,0,20));return b;}
    void iconState(View v,String glyph){if(v instanceof MaterialIconButton)((MaterialIconButton)v).icon(glyph);}
    void iconBadge(View v,String badge){if(v instanceof MaterialIconButton)((MaterialIconButton)v).badge(badge);}
    boolean isUiResumed(){return resumed;}
    void space(LinearLayout l,int height){View v=new View(this);l.addView(v,new LinearLayout.LayoutParams(1,dp(height)));}
    void addChip(LinearLayout row,View v){boolean icon=v instanceof MaterialIconButton;LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(icon?dp(48):-2,dp(icon?48:42));p.setMargins(0,0,dp(icon?2:7),0);row.addView(v,p);}
    TextView control(String symbol,String description){String glyph=description.equals("Shuffle")?"shuffle":description.equals("Previous")?"previous":description.equals("Next")?"next":description.equals("Repeat mode")?"repeat":"play";MaterialIconButton b=icon(glyph,description);b.setTextColor(INK);b.setBackground(round(SECONDARY_CONTAINER,0,24));return b;}
    void buildUI(){
        shell=column();shell.setBackgroundColor(BG);pad(shell,10,6,10,6);setContentView(shell);
        LinearLayout header=row();TextView title=text(getString(R.string.app_name),24,ACCENT,true);header.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        MaterialIconButton updateButton=icon("update","Check for updates");header.addView(updateButton,new LinearLayout.LayoutParams(dp(48),dp(48)));updateButton.setOnClickListener(v->updater.check());
        MaterialIconButton workButton=icon("work","Background work");header.addView(workButton,new LinearLayout.LayoutParams(dp(48),dp(48)));workUi=new BackgroundWork(this,workButton);
        Button repairButton=icon("repair","Repair damaged audio files");header.addView(repairButton,new LinearLayout.LayoutParams(dp(48),dp(48)));repairButton.setOnClickListener(v->repairMenu());accessButton=icon("shield","Edit access");header.addView(accessButton,new LinearLayout.LayoutParams(dp(48),dp(48)));accessButton.setOnClickListener(v->editAccess());shell.addView(header);space(shell,4);
        root=column();root.setBackgroundColor(BG);shell.addView(root,new LinearLayout.LayoutParams(-1,0,1));
        visual=new VisualLibrary(this);shell.addView(visual.view,new LinearLayout.LayoutParams(-1,0,1));visual.view.setVisibility(View.GONE);
        LinearLayout tabRow=row();tabRow.setBackground(round(SURFACE_LOW,0,24));pad(tabRow,3,3,3,3);
        tabs=new Button[3];String[] tabLabels={"Music","Videos","Gallery"};
        for(int i=0;i<tabs.length;i++){final int t=i;tabs[i]=navIcon(new String[]{"music","video","gallery"}[i],tabLabels[i]);tabs[i].setTextSize(11);tabs[i].setContentDescription(tabLabels[i]+" library");tabs[i].setOnClickListener(v->selectTab(t,true));LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(54+Math.max(0,getResources().getConfiguration().fontScale-1f)*13),1);lp.setMargins(dp(2),0,dp(2),0);tabRow.addView(tabs[i],lp);}
        space(shell,3);shell.addView(tabRow);paintTabs();paintAccess();
        LinearLayout imports=row();refreshButton=icon("refresh","Refresh storage");sort=icon("sort","Sort: "+sortLabel());folderBack=icon("folder-up","Back to folders");addChip(imports,refreshButton);addChip(imports,sort);addChip(imports,folderBack);folderBack.setVisibility(View.GONE);
        root.addView(imports);refreshButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){scanOrRequest(false);}});folderBack.setOnClickListener(new View.OnClickListener(){public void onClick(View v){activeFolder=null;selected.clear();search.setText("");refreshSongs();}});
        sort.setOnClickListener(new View.OnClickListener(){public void onClick(View v){new AlertDialog.Builder(MainActivity.this).setTitle("Sort songs by").setSingleChoiceItems(new String[]{"Name","Artist name","Most played","Folders"},sortMode,new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){sortMode=which;activeFolder=null;selected.clear();getPreferences(MODE_PRIVATE).edit().putInt("home-sort",which).apply();sort.setText("Sort: "+sortLabel());iconState(sort,sortMode==3?"folder":"sort");refreshSongs();d.dismiss();}}).setNegativeButton("Cancel",null).show();}});
        LinearLayout pRow=getResources().getConfiguration().screenWidthDp<320?row():imports;playlists=new Spinner(this);playlists.setBackground(round(CARD,BORDER,10));pad(playlists,9,0,9,0);pRow.addView(playlists,new LinearLayout.LayoutParams(0,dp(44),1));Button manage=icon("playlist","Manage playlists");LinearLayout.LayoutParams mp=new LinearLayout.LayoutParams(dp(48),dp(48));mp.leftMargin=dp(2);pRow.addView(manage,mp);if(pRow!=imports)root.addView(pRow);iconState(sort,sortMode==3?"folder":"sort");
        playlists.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onItemSelected(AdapterView<?> a,View v,int pos,long id){if(spinnerUpdating)return;List<String> names=store.names();String target=pos==0?null:pos<=names.size()?names.get(pos-1):null;if(!Objects.equals(target,currentList)){currentList=target;activeFolder=null;selected.clear();refreshSongs();}}public void onNothingSelected(AdapterView<?> a){}});
        manage.setOnClickListener(new View.OnClickListener(){public void onClick(View v){manageLists();}});
        space(root,4);LinearLayout searchRow=row();search=new EditText(this);search.setSingleLine(true);search.setTextColor(INK);search.setHintTextColor(MUTED);search.setHint("Search songs, artists, albums…");search.setTextSize(14);search.setBackground(round(CARD,BORDER,10));pad(search,11,6,11,6);searchRow.addView(search,new LinearLayout.LayoutParams(0,dp(44),1));selectAllButton=icon("select-all","Select all visible songs");searchRow.addView(selectAllButton,new LinearLayout.LayoutParams(dp(48),dp(48)));ratingFilterButton=icon("heart","Filter by rating: All");searchRow.addView(ratingFilterButton,new LinearLayout.LayoutParams(dp(48),dp(48)));ratingFilterButton.setOnClickListener(v->chooseRatingFilter());root.addView(searchRow);
        search.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int st,int c,int a){}public void onTextChanged(CharSequence s,int st,int b,int c){refreshSongs();}public void afterTextChanged(Editable e){}});
        selectionBar=row();selectionCount=text("0 selected",12,MUTED,true);selectionBar.addView(selectionCount,new LinearLayout.LayoutParams(-2,-2));
        Button selectAll=selectAllButton;Button clear=clearButton=icon("close","Clear selection");editTags=icon("tag","Edit tags");addList=icon("playlist-add","Add to playlist");remove=icon("remove","Remove from playlist");restore=icon("restore","Restore interrupted edits");audioTools=icon("tools","Audio tools");fileTools=icon("files","File operations");
        HorizontalScrollView h=new HorizontalScrollView(this);h.setHorizontalScrollBarEnabled(false);LinearLayout actions=row();addChip(actions,editTags);addChip(actions,audioTools);addChip(actions,fileTools);addChip(actions,addList);addChip(actions,remove);addChip(actions,restore);h.addView(actions);selectionBar.addView(h,new LinearLayout.LayoutParams(0,dp(48),1));selectionBar.addView(clear,new LinearLayout.LayoutParams(dp(48),dp(48)));root.addView(selectionBar);
        selectAll.setOnClickListener(new View.OnClickListener(){public void onClick(View v){for(SongStore.Song s:visible)selected.add(s.id);selectionChanged();}});
        clear.setOnClickListener(new View.OnClickListener(){public void onClick(View v){selected.clear();selectionChanged();}});
        editTags.setOnClickListener(new View.OnClickListener(){public void onClick(View v){editDialog();}});
        audioTools.setOnClickListener(new View.OnClickListener(){public void onClick(View v){audioToolsDialog();}});
        fileTools.setOnClickListener(new View.OnClickListener(){public void onClick(View v){fileToolsDialog();}});
        addList.setOnClickListener(new View.OnClickListener(){public void onClick(View v){addSelectionToPlaylist();}});
        remove.setOnClickListener(new View.OnClickListener(){public void onClick(View v){removeSelection();}});
        restore.setOnClickListener(new View.OnClickListener(){public void onClick(View v){restoreRecovery();}});
        status=text("",12,MUTED,false);pad(status,1,0,1,4);root.addView(status);
        tracks=new ListView(this);tracks.setDivider(new android.graphics.drawable.ColorDrawable(BORDER));tracks.setDividerHeight(dp(1));tracks.setCacheColorHint(Color.TRANSPARENT);tracks.setSelector(new android.graphics.drawable.ColorDrawable(SECONDARY_CONTAINER));adapter=new SongAdapter();tracks.setAdapter(adapter);root.addView(tracks,new LinearLayout.LayoutParams(-1,0,1));
        tracks.setOnItemClickListener(new AdapterView.OnItemClickListener(){public void onItemClick(AdapterView<?> a, View v,int position,long id){if(folderRoot()){activeFolder=folders.get(position).key;selected.clear();search.setText("");refreshSongs();return;}if(playback!=null){SongStore.Song s=visible.get(position);ArrayList<String> ids=new ArrayList<>();for(SongStore.Song song:visible)ids.add(song.id);startService(new Intent(MainActivity.this,PlaybackService.class));playback.playQueue(ids,s.id);refreshPlayer();}}});
        tracks.setOnItemLongClickListener(new AdapterView.OnItemLongClickListener(){public boolean onItemLongClick(AdapterView<?> a,View v,int position,long id){if(folderRoot()||busy)return false;String key=visible.get(position).id;if(!selected.add(key))selected.remove(key);selectionChanged();return true;}});
        LinearLayout now=column();now.setBackground(round(PRIMARY_CONTAINER,0,24));pad(now,10,4,10,5);
        nowTitle=text("Nothing playing",17,INK,true);nowTitle.setSingleLine(true);nowTitle.setEllipsize(android.text.TextUtils.TruncateAt.END);LinearLayout nowHead=row();nowHead.addView(nowTitle,new LinearLayout.LayoutParams(0,-2,1));Button lyrics=icon("lyrics","Lyrics");lyrics.setContentDescription("Read or edit lyrics for the current song");likeButton=icon("like","Like current song");dislikeButton=icon("dislike","Dislike current song");likeButton.setEnabled(false);dislikeButton.setEnabled(false);nowHead.addView(likeButton,new LinearLayout.LayoutParams(dp(48),dp(48)));nowHead.addView(dislikeButton,new LinearLayout.LayoutParams(dp(48),dp(48)));nowHead.addView(lyrics,new LinearLayout.LayoutParams(dp(48),dp(48)));likeButton.setOnClickListener(v->rateCurrent(MediaPreferenceState.LIKE));dislikeButton.setOnClickListener(v->rateCurrent(MediaPreferenceState.DISLIKE));lyrics.setOnClickListener(v->{if(playback!=null&&playback.song()!=null)openLyrics(playback.song());else Toast.makeText(this,"Choose a song first",Toast.LENGTH_SHORT).show();});now.addView(nowHead);
        nowArtist=text("Choose a song",12,MUTED,false);nowArtist.setSingleLine(true);nowArtist.setEllipsize(android.text.TextUtils.TruncateAt.END);now.addView(nowArtist);
        chapterPanel=column();pad(chapterPanel,0,5,0,3);LinearLayout chapterHeader=row();chapterTitle=text("Chapters",12,ACCENT,true);chapterTitle.setSingleLine(true);chapterTitle.setEllipsize(android.text.TextUtils.TruncateAt.END);chapterHeader.addView(chapterTitle,new LinearLayout.LayoutParams(0,dp(32),1));
        chapterToggle=text("▲",15,ACCENT,true);chapterToggle.setGravity(Gravity.CENTER);chapterToggle.setContentDescription("Collapse or expand chapters");chapterHeader.addView(chapterToggle,new LinearLayout.LayoutParams(dp(40),dp(32)));chapterPanel.addView(chapterHeader);
        chapterRows=column();chapterScroll=new ScrollView(this);chapterScroll.setFillViewport(true);chapterScroll.addView(chapterRows);chapterPanel.addView(chapterScroll,new LinearLayout.LayoutParams(-1,dp(112)));chapterPanel.setVisibility(View.GONE);now.addView(chapterPanel);
        chapterHeader.setOnClickListener(new View.OnClickListener(){public void onClick(View v){chapterExpanded=!chapterExpanded;chapterScroll.setVisibility(chapterExpanded?View.VISIBLE:View.GONE);chapterToggle.setText(chapterExpanded?"▲":"▼");}});
        seek=new SeekBar(this);seek.setProgressTintList(android.content.res.ColorStateList.valueOf(ACCENT));seek.setThumbTintList(android.content.res.ColorStateList.valueOf(ACCENT));seek.setMax(1000);now.addView(seek,new LinearLayout.LayoutParams(-1,dp(30)));
        LinearLayout times=row();elapsed=text("0:00",11,MUTED,false);total=text("0:00",11,MUTED,false);times.addView(elapsed,new LinearLayout.LayoutParams(0,-2,1));times.addView(total);now.addView(times);space(now,1);
        LinearLayout buttons=row();shuffleButton=control("⤨","Shuffle");TextView prev=control("⏮","Previous");playButton=control("▶","Play or pause");TextView next=control("⏭","Next");repeatButton=control("↻","Repeat mode");
        buttons.setGravity(Gravity.CENTER);for(TextView b:new TextView[]{shuffleButton,prev,playButton,next,repeatButton}){boolean main=b==playButton;LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(dp(main?64:48),dp(48));pp.setMargins(dp(2),0,dp(2),0);if(main)b.setBackground(round(ACCENT,0,24));else b.setBackground(round(SECONDARY_CONTAINER,0,24));buttons.addView(b,pp);}
        HorizontalScrollView transportScroll=new HorizontalScrollView(this);transportScroll.setHorizontalScrollBarEnabled(false);transportScroll.setFillViewport(true);transportScroll.addView(buttons);now.addView(transportScroll,new LinearLayout.LayoutParams(-1,dp(48)));root.addView(now);
        shuffleButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(playback!=null){playback.toggleShuffle();refreshPlayer();}}});
        prev.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(playback!=null)playback.previous();}});
        next.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(playback!=null)playback.next();}});
        playButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(playback!=null){if(playback.song()==null&&!visible.isEmpty()){ArrayList<String> ids=new ArrayList<>();for(SongStore.Song s:visible)ids.add(s.id);startService(new Intent(MainActivity.this,PlaybackService.class));playback.playQueue(ids,ids.get(0));}else playback.toggle();refreshPlayer();}}});
        repeatButton.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(playback!=null){playback.cycleRepeat();refreshPlayer();}}});
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){public void onProgressChanged(SeekBar bar,int progress,boolean user){if(user&&playback!=null)elapsed.setText(time((long)progress*playback.duration()/1000));}public void onStartTrackingTouch(SeekBar b){dragging=true;}public void onStopTrackingTouch(SeekBar b){if(playback!=null)playback.seek((int)((long)b.getProgress()*playback.duration()/1000));dragging=false;}});
    }
    String sortLabel(){return sortMode==1?"Artist ↕":sortMode==2?"Most played ↕":sortMode==3?"Folders ↕":"Name ↕";}
    String time(long ms){long s=Math.max(0,ms/1000);return String.format(Locale.ROOT,"%d:%02d",s/60,s%60);}
    void refreshPlayer(){
        if(playback==null)return;SongStore.Song s=playback.song();if(sortMode==2&&currentList==null&&seenRevision!=store.playRevision()){seenRevision=store.playRevision();refreshSongs();}
        paintRating(s);nowTitle.setText(s==null?"Nothing playing":s.display());nowArtist.setText(playback.error().isEmpty()?(s==null?"Choose a song":s.sub()):playback.error());
        playButton.setText(playback.wantsPlayback()?"Pause":"Play");iconState(playButton,playback.wantsPlayback()?"pause":"play");
        playButton.setTextColor(0xffffffff);shuffleButton.setTextColor(playback.shuffle()?ACCENT:MUTED);if(shuffleButton.isSelected()!=playback.shuffle()){shuffleButton.setSelected(playback.shuffle());shuffleButton.setBackground(round(playback.shuffle()?PRIMARY_CONTAINER:SECONDARY_CONTAINER,playback.shuffle()?ACCENT:0,24));}repeatButton.setTextColor(playback.repeat()!=0?ACCENT:MUTED);if(repeatButton.isSelected()!=(playback.repeat()!=0)){repeatButton.setSelected(playback.repeat()!=0);repeatButton.setBackground(round(playback.repeat()!=0?PRIMARY_CONTAINER:SECONDARY_CONTAINER,playback.repeat()!=0?ACCENT:0,24));}
        repeatButton.setText(playback.repeat()==1?"Repeat one":playback.repeat()==2?"Repeat all":"Repeat off");iconState(repeatButton,playback.repeat()==1?"repeat-one":"repeat");repeatButton.setContentDescription(playback.repeat()==1?"Repeat one":playback.repeat()==2?"Repeat all":"Repeat off");
        int d=playback.duration(),p=playback.position();refreshChapters(s,p);if(!dragging){seek.setProgress(d<=0?0:(int)((long)p*1000/d));elapsed.setText(time(p));}total.setText(time(d));seek.setEnabled(d>0);
    }
    void refreshChapters(final SongStore.Song song,int position){
        if(song!=null&&!song.chaptersScanned&&!busy&&chapterReads.add(song.id)){
            worker.submit(new Runnable(){public void run(){List<Mp3Chapters.Chapter> parts=song.mp3()?SongStore.readChapters(MainActivity.this,Uri.parse(song.id)):Collections.<Mp3Chapters.Chapter>emptyList();store.updateChapters(song.id,parts);runOnUiThread(new Runnable(){public void run(){chapterReads.remove(song.id);}});}});
        }
        if(song==null||song.chapters.isEmpty()){
            chapterPanel.setVisibility(View.GONE);chapterSongId=null;shownChapters=Collections.emptyList();highlightedChapter=-1;return;
        }
        chapterPanel.setVisibility(View.VISIBLE);
        if(!song.id.equals(chapterSongId)||shownChapters!=song.chapters){
            chapterSongId=song.id;shownChapters=song.chapters;chapterRows.removeAllViews();chapterScroll.getLayoutParams().height=dp(Math.min(112,Math.max(36,shownChapters.size()*34)));chapterScroll.requestLayout();highlightedChapter=-1;chapterExpanded=true;chapterScroll.setVisibility(View.VISIBLE);chapterToggle.setText("▲");
            for(final Mp3Chapters.Chapter chapter:shownChapters){
                TextView v=text(Mp3Chapters.time(chapter.startMs)+"  •  "+chapter.title,13,INK,false);pad(v,8,6,8,6);v.setMinHeight(dp(33));v.setSingleLine(true);v.setEllipsize(android.text.TextUtils.TruncateAt.END);v.setClickable(true);v.setFocusable(true);
                v.setContentDescription("Jump to "+chapter.title+" at "+Mp3Chapters.time(chapter.startMs));
                v.setOnClickListener(new View.OnClickListener(){public void onClick(View view){if(playback!=null)playback.seek((int)chapter.startMs);refreshPlayer();}});
                chapterRows.addView(v,new LinearLayout.LayoutParams(-1,-2));
            }
        }
        int active=-1;for(int i=0;i<shownChapters.size();i++)if(position>=shownChapters.get(i).startMs)active=i;else break;
        if(active!=highlightedChapter){
            if(highlightedChapter>=0&&highlightedChapter<chapterRows.getChildCount()){TextView old=(TextView)chapterRows.getChildAt(highlightedChapter);old.setTextColor(INK);old.setBackgroundColor(Color.TRANSPARENT);}
            highlightedChapter=active;
            if(active>=0&&active<chapterRows.getChildCount()){TextView current=(TextView)chapterRows.getChildAt(active);current.setTextColor(ACCENT);current.setBackground(round(PRIMARY_CONTAINER,0,8));chapterScroll.smoothScrollTo(0,current.getTop());}
        }
        chapterTitle.setText("Chapters ("+shownChapters.size()+")"+(active>=0?" · "+shownChapters.get(active).title:""));
    }
    class SongAdapter extends BaseAdapter {
        public int getCount(){return folderRoot()?folders.size():visible.size();}public Object getItem(int pos){return folderRoot()?folders.get(pos):visible.get(pos);}public long getItemId(int pos){return pos;}
        public View getView(int position,View old,android.view.ViewGroup parent){
            if(folderRoot()){
                FolderRow folder=folders.get(position);LinearLayout r=row();pad(r,3,5,3,5);MaterialIconButton icon=icon("folder","Folder");icon.setClickable(false);icon.setFocusable(false);icon.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);r.addView(icon,new LinearLayout.LayoutParams(dp(48),dp(48)));LinearLayout labels=column();
                TextView name=text(folder.name,16,INK,true);name.setSingleLine(true);name.setEllipsize(android.text.TextUtils.TruncateAt.END);labels.addView(name);labels.addView(text(folder.count+" audio track"+(folder.count==1?"":"s")+"  •  "+folder.device,12,MUTED,false));r.addView(labels,new LinearLayout.LayoutParams(0,-2,1));r.addView(text("›",23,MUTED,true));return r;
            }
            final SongStore.Song s=visible.get(position);LinearLayout r=row();pad(r,0,4,0,4);
            CheckBox check=new CheckBox(MainActivity.this);check.setButtonTintList(android.content.res.ColorStateList.valueOf(ACCENT));check.setChecked(selected.contains(s.id));check.setFocusable(false);check.setEnabled(!busy);check.setContentDescription("Select "+s.display());r.addView(check,new LinearLayout.LayoutParams(dp(48),dp(48)));
            check.setOnClickListener(new View.OnClickListener(){public void onClick(View v){if(check.isChecked())selected.add(s.id);else selected.remove(s.id);selectionChanged();}});
            LinearLayout labels=column();TextView title=text(s.display(),15,INK,true);title.setSingleLine(true);title.setEllipsize(android.text.TextUtils.TruncateAt.END);labels.addView(title);
            TextView sub=text(s.sub()+(s.rating==MediaPreferenceState.LIKE?"  •  Liked":s.rating==MediaPreferenceState.DISLIKE?"  •  Disliked":"")+(sortMode==2&&currentList==null?"  •  "+s.plays+" plays":""),12,MUTED,false);sub.setSingleLine(true);sub.setEllipsize(android.text.TextUtils.TruncateAt.END);labels.addView(sub);r.addView(labels,new LinearLayout.LayoutParams(0,-2,1));
            TextView length=text(time(s.duration),12,MUTED,false);pad(length,4,0,3,0);r.addView(length);return r;
        }
    }
    void selectionChanged(){boolean any=!selected.isEmpty()&&!folderRoot();selectionCount.setText(selected.size()+" selected");selectionCount.setVisibility(any?View.VISIBLE:View.GONE);
        for(Button b:new Button[]{editTags,audioTools,fileTools,addList,clearButton}){b.setVisibility(any?View.VISIBLE:View.GONE);b.setEnabled(any&&!busy);}
        remove.setVisibility(any&&currentList!=null?View.VISIBLE:View.GONE);remove.setEnabled(any&&!busy&&currentList!=null);
        selectAllButton.setVisibility(folderRoot()?View.GONE:View.VISIBLE);selectAllButton.setEnabled(!busy);
        int pending=tags.pendingCount();restore.setVisibility(pending>0?View.VISIBLE:View.GONE);restore.setEnabled(!busy);iconBadge(restore,pending>0?String.valueOf(pending):"");
        selectionBar.setVisibility(any||pending>0?View.VISIBLE:View.GONE);adapter.notifyDataSetChanged();}
    void refreshSongs(){
        String term=search==null?"":search.getText().toString().trim().toLowerCase(Locale.ROOT);
        List<SongStore.Song> all=hasReadPermission()?store.all(currentList):Collections.<SongStore.Song>emptyList();if(ratingFilter!=MediaPreferenceState.NONE){ArrayList<SongStore.Song> rated=new ArrayList<>();for(SongStore.Song song:all)if(MediaPreferenceState.matches(song.rating,ratingFilter))rated.add(song);all=rated;}visible=new ArrayList<>();folders.clear();
        if(folderRoot()){
            LinkedHashMap<String,FolderRow> groups=new LinkedHashMap<>();
            for(SongStore.Song song:all){String key=folderKey(song);FolderRow f=groups.get(key);if(f==null){String device=song.device.isEmpty()?"Storage":song.device;f=new FolderRow(key,FolderNames.last(song.folder,device),device);groups.put(key,f);}f.count++;}
            for(FolderRow folder:groups.values())if(folder.name.toLowerCase(Locale.ROOT).contains(term))folders.add(folder);
            Collections.sort(folders,new Comparator<FolderRow>(){public int compare(FolderRow a,FolderRow b){int n=a.name.compareToIgnoreCase(b.name);return n!=0?n:a.key.compareToIgnoreCase(b.key);}});
            search.setHint("Search folders…");folderBack.setVisibility(View.GONE);
            status.setText(!hasReadPermission()?"Allow music access with Refresh":folders.size()+" folders"+ratingScope());
        }else{
            String folderName="";
            for(SongStore.Song song:all){
                if(currentList==null&&sortMode==3&&activeFolder!=null&&!activeFolder.equals(folderKey(song)))continue;
                if(currentList==null&&sortMode==3&&activeFolder!=null)folderName=FolderNames.last(song.folder,song.device);
                if((song.display()+" "+song.artist+" "+song.album+" "+song.name).toLowerCase(Locale.ROOT).contains(term))visible.add(song);
            }
            if(currentList==null)Collections.sort(visible,new Comparator<SongStore.Song>(){public int compare(SongStore.Song a,SongStore.Song b){int n=sortMode==1?a.artist.compareToIgnoreCase(b.artist):sortMode==2?Long.compare(b.plays,a.plays):0;return n!=0?n:a.display().compareToIgnoreCase(b.display());}});
            search.setHint("Search songs, artists, albums…");folderBack.setVisibility(currentList==null&&sortMode==3&&activeFolder!=null?View.VISIBLE:View.GONE);
            status.setText(!hasReadPermission()?"Allow music access with Refresh":(folderName.isEmpty()?"":folderName+"  •  ")+visible.size()+" audio tracks"+ratingScope()+(all.isEmpty()&&ratingFilter==MediaPreferenceState.NONE?"  •  Tap Refresh to scan storage":""));
        }
        selectionChanged();
    }
    String ratingScope(){return ratingFilter==MediaPreferenceState.LIKE?"  •  Liked":ratingFilter==MediaPreferenceState.DISLIKE?"  •  Disliked":"";}
    void chooseRatingFilter(){
        if(busy)return;String[] labels={"All songs","Liked songs","Disliked songs"};int index=ratingFilter==1?1:ratingFilter==-1?2:0;
        new AlertDialog.Builder(this).setTitle("Audio rating filter").setSingleChoiceItems(labels,index,(d,which)->{ratingFilter=which==1?1:which==2?-1:0;activeFolder=null;selected.clear();ratingFilterButton.setText("Filter by rating: "+labels[which]);iconState(ratingFilterButton,which==1?"like":which==2?"dislike":"heart");ratingFilterButton.setSelected(which!=0);ratingFilterButton.setBackground(round(which!=0?PRIMARY_CONTAINER:SURFACE_LOW,0,24));refreshSongs();d.dismiss();}).setNegativeButton("Cancel",null).show();
    }
    void rateCurrent(int requested){
        if(playback==null||playback.song()==null)return;String id=playback.song().id;
        store.toggleRating(id,requested);selected.remove(id);refreshSongs();paintRating(playback.song());
    }
    void paintRating(SongStore.Song song){
        if(likeButton==null||dislikeButton==null)return;boolean valid=song!=null;int rating=valid?store.rating(song.id):0;
        paintRatingButton(likeButton,valid,rating==1,"like","Like current song","Remove like");
        paintRatingButton(dislikeButton,valid,rating==-1,"dislike","Dislike current song","Remove dislike");
    }
    void paintRatingButton(Button button,boolean enabled,boolean active,String glyph,String neutral,String undo){
        button.setEnabled(enabled);button.setText(active?undo:neutral);iconState(button,active?glyph+"-filled":glyph);
        if(button.isSelected()!=active){button.setSelected(active);button.setBackground(round(active?SECONDARY_CONTAINER:SURFACE_LOW,active?ACCENT:0,24));}
    }
    void refreshPlaylists(){
        spinnerUpdating=true;ArrayList<String> names=new ArrayList<>();names.add("All songs");names.addAll(store.names());
        ArrayAdapter<String> a=new ArrayAdapter<String>(this,android.R.layout.simple_spinner_item,names){@Override public View getView(int p,View c,android.view.ViewGroup g){TextView v=(TextView)super.getView(p,c,g);v.setTextColor(INK);v.setTextSize(14);return v;}@Override public View getDropDownView(int p,View c,android.view.ViewGroup g){TextView v=(TextView)super.getDropDownView(p,c,g);v.setTextColor(Color.BLACK);return v;}};
        a.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);playlists.setAdapter(a);int pos=currentList==null?0:names.indexOf(currentList);if(pos<0){pos=0;currentList=null;}playlists.setSelection(pos,false);spinnerUpdating=false;
    }
    boolean hasReadPermission(){return checkSelfPermission(Build.VERSION.SDK_INT>=33?android.Manifest.permission.READ_MEDIA_AUDIO:android.Manifest.permission.READ_EXTERNAL_STORAGE)==PackageManager.PERMISSION_GRANTED;}
        void selectTab(int next,boolean request){
        if(busy&&next!=tab){Toast.makeText(this,"Finish the current media operation first.",Toast.LENGTH_SHORT).show();return;}
        if(next==tab){if(next!=0&&request&&!visual.back())visual.refresh(true);return;}
        if(visual!=null)visual.hide();
        tab=next;root.setVisibility(tab==0?View.VISIBLE:View.GONE);visual.view.setVisibility(tab==0?View.GONE:View.VISIBLE);paintTabs();
        if(tab!=0)visual.show(tab==1,request);
    }
    void paintTabs(){if(tabs==null)return;for(int i=0;i<tabs.length;i++){boolean on=i==tab;tabs[i].setBackground(round(on?SECONDARY_CONTAINER:SURFACE_LOW,0,22));tabs[i].setTextColor(on?ON_PRIMARY_CONTAINER:MUTED);tabs[i].setSelected(on);}}
    void pauseMusicForVideo(){if(playback!=null)playback.pause();}
    boolean canManageMedia(){return Build.VERSION.SDK_INT>=31&&MediaStore.canManageMedia(this);}
    boolean editLocationGranted(){return Build.VERSION.SDK_INT<29||checkSelfPermission(android.Manifest.permission.ACCESS_MEDIA_LOCATION)==PackageManager.PERMISSION_GRANTED;}
    void paintAccess(){if(accessButton!=null){boolean granted=canManageMedia()&&editLocationGranted();accessButton.setText(granted?"Edit access enabled":"Edit access");iconState(accessButton,granted?"shield-check":"shield");}}
    void editAccess(){
        if(busy)return;
        if(Build.VERSION.SDK_INT<31){new AlertDialog.Builder(this).setTitle("Media editing access").setMessage("This Android version controls editing of files created by other apps. Spandana groups selected tracks in one approval when supported, and never removes Android safeguards.").setPositiveButton("OK",null).show();return;}
        String msg=canManageMedia()&&editLocationGranted()?"Media management is enabled. Android can reduce repeated write confirmations. Spandana still asks before deleting files. You can revoke access in system settings.":"Enable Android media management once to reduce repeated tag-edit and rename approvals. Android may also need the media-location permission for silent write requests; Sangeet does not read photo locations. This is optional, and normal confirmation continues if you decline. Deletion always needs your explicit confirmation.";
        new AlertDialog.Builder(this).setTitle("Media editing access").setMessage(msg).setNegativeButton("Cancel",null).setPositiveButton(canManageMedia()&&editLocationGranted()?"Settings":"Continue",(d,w)->{
            if(!editLocationGranted())requestPermissions(new String[]{android.Manifest.permission.ACCESS_MEDIA_LOCATION},EDIT_LOCATION);else openMediaSettings();
        }).show();
    }
    void openMediaSettings(){try{startActivityForResult(new Intent(android.provider.Settings.ACTION_REQUEST_MANAGE_MEDIA,Uri.parse("package:"+getPackageName())),EDIT_ACCESS_SETTINGS);}catch(Exception e){Toast.makeText(this,"Media management settings are unavailable on this device.",Toast.LENGTH_LONG).show();}}
    void scanOrRequest(boolean initial){
        if(busy)return;
        ArrayList<String> permissions=new ArrayList<>();
        if(!hasReadPermission())permissions.add(Build.VERSION.SDK_INT>=33?android.Manifest.permission.READ_MEDIA_AUDIO:android.Manifest.permission.READ_EXTERNAL_STORAGE);
        if(initial&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)permissions.add(android.Manifest.permission.POST_NOTIFICATIONS);
        if(!permissions.isEmpty()){requestPermissions(permissions.toArray(new String[0]),MEDIA_PERM);return;}
        scanNow();
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] grants){
        super.onRequestPermissionsResult(request,permissions,grants);
        if(request==MEDIA_PERM){if(hasReadPermission())scanNow();else{refreshSongs();Toast.makeText(this,"Music access is needed to scan files. Tap Refresh to try again.",Toast.LENGTH_LONG).show();}}
        else if(request==VISUAL_PERM){if(visual!=null)visual.refresh(false);}
        else if(request==EDIT_LOCATION){openMediaSettings();}
        else if(request==LEGACY_WRITE){if(checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)==PackageManager.PERMISSION_GRANTED)finishWriteApproval(true);else finishWriteApproval(false);}
    }
    void scanNow(){
        if(busy||!hasReadPermission())return;setBusy(true,"Scanning internal storage and SD card…");
        worker.submit(new Runnable(){public void run(){
            final LibraryScanner.Result result;
            try{result=LibraryScanner.scan(MainActivity.this,store.snapshot());store.reconcile(result);}
            catch(Exception ex){runOnUiThread(new Runnable(){public void run(){setBusy(false,"");refreshSongs();showReport("Scan failed",Collections.singletonList("Existing library kept. "+ex.getMessage()));}});return;}
            runOnUiThread(new Runnable(){public void run(){
                if(playback!=null)for(Map.Entry<String,String> e:result.aliases.entrySet())playback.renamed(e.getKey(),e.getValue());
                HashSet<String> ids=new HashSet<>();for(SongStore.Song song:store.all(null))ids.add(song.id);selected.retainAll(ids);if(playback!=null&&!result.successful.isEmpty())playback.retainAvailable(ids);
                setBusy(false,"");refreshSongs();if(result.successful.isEmpty())Toast.makeText(MainActivity.this,"No media volume could be read. Existing library kept.",Toast.LENGTH_LONG).show();else if(!result.failures.isEmpty())Toast.makeText(MainActivity.this,"Some storage volumes could not be scanned.",Toast.LENGTH_LONG).show();
            }});
        }});
    }
    void hold(Uri uri,int flags){int rw=flags&(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);try{getContentResolver().takePersistableUriPermission(uri,rw);}catch(Exception ignored){}}
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==BATCH_MP3_FOLDER){BatchMp3 job=pendingBatchMp3;pendingBatchMp3=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&job!=null){Uri folder=data.getData();hold(folder,data.getFlags());runBatchMp3(job,folder);}else if(result==RESULT_OK)showReport("Conversion interrupted",Collections.singletonList("Select the media again. Originals unchanged."));return;}
        if(request==VIDEO_AUDIO_SAVE){VideoAudioExtract.Prepared prepared=pendingVideoAudio;pendingVideoAudio=null;if(prepared!=null){if(result==RESULT_OK&&data!=null&&data.getData()!=null)saveExtractedAudio(prepared,data.getData());else{prepared.cleanup();Toast.makeText(this,"Save cancelled; original video unchanged.",Toast.LENGTH_SHORT).show();}}else if(result==RESULT_OK)showReport("MP3 save interrupted",Collections.singletonList("The staged audio is no longer available. No video was modified. The file picker may have made an empty document; extract again to save a new file."));return;}
        if(request==VIDEO_SAVE){QuickVideoTrim trim=pendingVideoTrim;pendingVideoTrim=null;if(trim!=null)trim.saveResult(result,data);return;}
        if(request==LYRIC_PICK){SongStore.Song song=pendingLyricSong;boolean canWrite=pendingLyricWritable;pendingLyricSong=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&song!=null){Uri uri=data.getData();worker.submit(()->{try(java.io.InputStream in=getContentResolver().openInputStream(uri)){String lyric=LyricsReader.localFile(in);runOnUiThread(()->lyricsDialog(song,lyric,canWrite));}catch(Exception e){runOnUiThread(()->showReport("Cannot open lyrics",Collections.singletonList(e.getMessage())));}});}return;}
        if(request==VISUAL_SAVE){PhotoEditor editor=pendingPhoto;pendingPhoto=null;if(editor!=null)editor.saveResult(result,data);return;}
        if(request==VISUAL_TRASH||request==VISUAL_DELETE_APPROVAL){if(visual!=null)visual.mutationResult(request,result);return;}
        if(request==VISUAL_OPEN){if(result==RESULT_OK&&data!=null&&data.getData()!=null&&visual!=null&&tab!=0)visual.openPicked(data.getData());return;}
        if(request==REPAIR_PICK){if(result==RESULT_OK&&data!=null)repairPicked(data);return;}
        if(request==REPAIR_FOLDER){if(result==RESULT_OK&&data!=null&&data.getData()!=null&&pendingRepair!=null){Uri folder=data.getData();hold(folder,data.getFlags());saveRepairCopies(folder);}else if(pendingRepair!=null)repairReadyDialog();return;}
        if(request==EDIT_ACCESS_SETTINGS){paintAccess();return;}
        if(request==WRITE_APPROVAL){if(result!=RESULT_OK){finishWriteApproval(false);return;}advanceWriteApproval();return;}
        if(request==DELETE_APPROVAL){ArrayList<SongStore.Song> songs=pendingDelete;pendingDelete=null;if(result==RESULT_OK&&songs!=null)checkDeleted(songs);else{if(playback!=null)playback.setEditing(false);setBusy(false,"");refreshSongs();}return;}
        if(request==CREATE_AUDIO){AudioProcessor.Job job=pendingAudio;pendingAudio=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&job!=null){Uri uri=data.getData();hold(uri,data.getFlags());runAudio(job,uri);} }
    }
    void setBusy(boolean value,String msg){busy=value;refreshButton.setEnabled(!value);if(workUi!=null){if(value)workUi.begin(msg);else workUi.end();}selectionChanged();}
    void workProgress(String msg){runOnUiThread(()->{if(busy&&workUi!=null)workUi.update(msg);});}
    boolean mediaUri(Uri u){return MediaStore.AUTHORITY.equals(u.getAuthority());}
    List<Uri> songUris(Collection<SongStore.Song> songs){ArrayList<Uri> a=new ArrayList<>();for(SongStore.Song song:songs)a.add(Uri.parse(song.id));return a;}
    void requestWrite(Collection<Uri> uris,Runnable action){
        if(busy||pendingWrite!=null)return;
        pendingWrite=action;writeUris=new ArrayList<>();for(Uri u:uris)if(mediaUri(u)&&checkUriPermission(u,android.os.Process.myPid(),android.os.Process.myUid(),Intent.FLAG_GRANT_WRITE_URI_PERMISSION)!=PackageManager.PERMISSION_GRANTED&&!writeUris.contains(u))writeUris.add(u);writeIndex=0;
        if(writeUris.isEmpty()){finishWriteApproval(true);return;}
        setBusy(true,"Waiting for file access…");
        if(Build.VERSION.SDK_INT<=28){if(checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)==PackageManager.PERMISSION_GRANTED)finishWriteApproval(true);else requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE},LEGACY_WRITE);}
        else advanceWriteApproval();
    }
    void advanceWriteApproval(){
        try{
            if(Build.VERSION.SDK_INT>=30){
                if(writeIndex>=writeUris.size()){finishWriteApproval(true);return;}
                int end=Math.min(writeIndex+500,writeUris.size());List<Uri> group=new ArrayList<>(writeUris.subList(writeIndex,end));writeIndex=end;
                PendingIntent permission=MediaStore.createWriteRequest(getContentResolver(),group);
                startIntentSenderForResult(permission.getIntentSender(),WRITE_APPROVAL,null,0,0,0);
            }else if(Build.VERSION.SDK_INT==29){
                while(writeIndex<writeUris.size()){
                    Uri u=writeUris.get(writeIndex++);
                    try(ParcelFileDescriptor f=getContentResolver().openFileDescriptor(u,"rw")){if(f==null)throw new java.io.IOException("Cannot open file");}
                    catch(android.app.RecoverableSecurityException e){startIntentSenderForResult(e.getUserAction().getActionIntent().getIntentSender(),WRITE_APPROVAL,null,0,0,0);return;}
                }
                finishWriteApproval(true);
            }else finishWriteApproval(true);
        }catch(Exception ex){finishWriteApproval(false);Toast.makeText(this,"File access unavailable: "+ex.getMessage(),Toast.LENGTH_LONG).show();}
    }
    void finishWriteApproval(boolean approved){
        Runnable action=pendingWrite;pendingWrite=null;writeUris.clear();setBusy(false,"");refreshSongs();
        if(approved&&action!=null)action.run();else Toast.makeText(this,"No file changes made.",Toast.LENGTH_SHORT).show();
    }
    void manageLists(){
        ArrayList<String> options=new ArrayList<>();options.add("Create playlist");if(currentList!=null){options.add("Rename "+currentList);options.add("Delete "+currentList);}new AlertDialog.Builder(this).setTitle("Playlists").setItems(options.toArray(new String[0]),new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){if(which==0)nameDialog(null,false);else if(which==1)nameDialog(currentList,false);else if(which==2)new AlertDialog.Builder(MainActivity.this).setMessage("Delete this playlist? Audio files will stay on your device.").setNegativeButton("Cancel",null).setPositiveButton("Delete",new DialogInterface.OnClickListener(){public void onClick(DialogInterface x,int w){store.deleteList(currentList);currentList=null;selected.clear();refreshPlaylists();refreshSongs();}}).show();}}).show();
    }
    void nameDialog(final String old,final boolean addSelected){
        EditText entry=new EditText(this);entry.setSingleLine(true);entry.setHint("Playlist name");if(old!=null)entry.setText(old);
        new AlertDialog.Builder(this).setTitle(old==null?"Create playlist":"Rename playlist").setView(entry).setNegativeButton("Cancel",null).setPositiveButton("Save",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){
            String n=entry.getText().toString().trim();boolean ok=old==null?store.addList(n):store.renameList(old,n);
            if(!ok){Toast.makeText(MainActivity.this,"Enter a unique playlist name",Toast.LENGTH_SHORT).show();return;}if(addSelected){store.addTo(n,selected);Toast.makeText(MainActivity.this,"Added to "+n,Toast.LENGTH_SHORT).show();}else currentList=n;refreshPlaylists();refreshSongs();
        }}).show();
    }
    void addSelectionToPlaylist(){if(selected.isEmpty()||busy)return;ArrayList<String> names=new ArrayList<>(store.names());names.add("＋ New playlist");
        new AlertDialog.Builder(this).setTitle("Add "+selected.size()+" selected songs").setItems(names.toArray(new String[0]),new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int i){if(i==names.size()-1)nameDialog(null,true);else{store.addTo(names.get(i),selected);Toast.makeText(MainActivity.this,"Added to "+names.get(i),Toast.LENGTH_SHORT).show();}}}).show();
    }
    void removeSelection(){if(selected.isEmpty()||busy)return;new AlertDialog.Builder(this).setMessage(currentList==null?"Remove selected songs from the library and playlists? Audio files will not be deleted.":"Remove selected songs from this playlist? Audio files will not be deleted.").setNegativeButton("Cancel",null).setPositiveButton("Remove",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){if(currentList==null)store.removeSongs(selected);else store.removeFrom(currentList,selected);selected.clear();refreshSongs();}}).show();}
    void refreshRecovery(){int n=tags.pendingCount();restore.setText("Restore interrupted edits ("+n+")");selectionChanged();}
    void restoreRecovery(){
        if(busy)return;new AlertDialog.Builder(this).setTitle("Restore interrupted edits").setMessage("Restore the saved original files from interrupted tag writes? This overwrites only the affected files.").setNegativeButton("Cancel",null).setPositiveButton("Restore",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){requestWrite(tags.pendingUris(),new Runnable(){public void run(){restoreAuthorized();}});}}).show();
    }
    void restoreAuthorized(){setBusy(true,"Restoring files…");if(playback!=null)playback.setEditing(true);worker.submit(new Runnable(){public void run(){final List<String> result=tags.restore();for(SongStore.Song s:store.all(null))try{store.put(SongStore.read(MainActivity.this,Uri.parse(s.id)));}catch(Exception ignored){}store.save();runOnUiThread(new Runnable(){public void run(){if(playback!=null)playback.setEditing(false);setBusy(false,"");refreshSongs();refreshRecovery();showReport("Restore report",result);}});}});
    }
    void showReport(String title,List<String> rows){if(isFinishing()||isDestroyed())return;StringBuilder b=new StringBuilder();for(String r:rows)b.append(r).append("\n");new AlertDialog.Builder(this).setTitle(title).setMessage(b.toString().trim()).setPositiveButton("Close",null).show();}
    void openLyrics(SongStore.Song song){
        if(busy)return;setBusy(true,"Reading local lyrics…");
        worker.submit(()->{java.io.File temp=null;String text="",message="";boolean writable=false;
            try{temp=java.io.File.createTempFile("lyrics-",".bin",getCacheDir());tags.saveOriginal(Uri.parse(song.id),temp);
                if(AudioIntegrity.isMp4(temp,AudioIntegrity.prefix(temp).bytes)){
                    text=LyricsReader.readMp4(temp);if(song.name.toLowerCase(Locale.ROOT).endsWith(".m4a"))try{M4aLyricWriter.metadataList(M4aLyricWriter.inspect(temp).root);writable=true;}catch(Exception unsupported){message="M4A lyrics are read-only: "+unsupported.getMessage();}
                    else message="Repair mislabeled audio to .m4a or use the original M4A file first; read-only.";
                }
                else{AudioIntegrity.validateMp3(temp);text=TagWriter.readLyrics(temp);writable=true;}
            }catch(Exception ex){message="Embedded lyrics unavailable: "+ex.getMessage();}finally{if(temp!=null)temp.delete();}
            final String words=text,note=message;final boolean canWrite=writable;
            runOnUiThread(()->{setBusy(false,"");if(!note.isEmpty())Toast.makeText(this,note,Toast.LENGTH_LONG).show();lyricsDialog(song,words,canWrite);});
        });
    }
    void lyricsDialog(SongStore.Song song,String words,boolean writable){
        if(isFinishing()||isDestroyed())return;
        LinearLayout body=column();pad(body,15,8,15,8);body.addView(text(writable?"Edit embedded lyrics in this verified MP3 or M4A. Audio packets, other metadata and chapters are preserved.":"Read-only for this audio format. Import local UTF-8/UTF-16 lyric text to read it.",13,MUTED,false));
        EditText lyrics=new EditText(this);lyrics.setTextSize(16);lyrics.setGravity(Gravity.TOP);lyrics.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE);lyrics.setText(words);lyrics.setHint("No embedded lyrics");lyrics.setSelectAllOnFocus(false);if(!writable){lyrics.setKeyListener(null);lyrics.setTextIsSelectable(true);}body.addView(lyrics,new LinearLayout.LayoutParams(-1,dp(260)));
        AlertDialog.Builder builder=new AlertDialog.Builder(this).setTitle(song.display()+" • Lyrics").setView(body).setNegativeButton("Close",null).setNeutralButton("Import local file",(d,n)->{
            pendingLyricSong=song;pendingLyricWritable=writable;Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);try{startActivityForResult(pick,LYRIC_PICK);}catch(Exception ex){pendingLyricSong=null;showReport("Lyrics",Collections.singletonList("Local picker unavailable"));}
        });
        if(writable)builder.setPositiveButton("Save lyrics",(d,n)->{
            String updated=lyrics.getText().toString();if(updated.length()>LyricsReader.MAX){showReport("Lyrics unchanged",Collections.singletonList("Text exceeds the 1 MiB cap"));return;}
            new AlertDialog.Builder(this).setTitle("Save embedded lyrics?").setMessage("Permanently update the original file's embedded lyrics. Audio bytes and other tags will be verified and protected; unsupported layouts remain unchanged.").setNegativeButton("Cancel",null).setPositiveButton("Save original",(x,y)->requestWrite(Collections.singletonList(Uri.parse(song.id)),()->writeTags(Collections.singletonList(song),Collections.singletonMap("lyrics",updated),false))).show();
        });
        builder.show();
    }
    void editDialog(){
        if(busy||selected.isEmpty())return;final ArrayList<SongStore.Song> songs=new ArrayList<>();for(String id:selected){SongStore.Song s=store.find(id);if(s!=null)songs.add(s);}if(songs.isEmpty())return;
        final LinearLayout fields=column();pad(fields,17,7,17,10);TextView guide=text("Tag editing is for verified MP3 files only. Tick only the fields to change. A checked blank field clears that tag; unchecked fields are kept.",13,0xff425252,false);fields.addView(guide);
        final CheckBox fromName=new CheckBox(this);fromName.setText("Use each filename as its title");fields.addView(fromName);
        final CheckBox[] apply=new CheckBox[TagWriter.FIELDS.length];final EditText[] values=new EditText[TagWriter.FIELDS.length];
        for(int i=0;i<TagWriter.FIELDS.length;i++){apply[i]=new CheckBox(this);apply[i].setText("Change "+TagWriter.LABELS[i]);fields.addView(apply[i]);values[i]=new EditText(this);values[i].setTextSize(15);values[i].setSingleLine(true);values[i].setHint(TagWriter.LABELS[i]);if(songs.size()==1&&!TagWriter.FIELDS[i].equals("comment"))values[i].setText(songs.get(0).field(TagWriter.FIELDS[i]));values[i].setEnabled(false);fields.addView(values[i]);final int n=i;apply[i].setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener(){public void onCheckedChanged(CompoundButton button,boolean chk){values[n].setEnabled(chk);}});}
        fromName.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener(){public void onCheckedChanged(CompoundButton b,boolean checked){if(checked){apply[0].setChecked(false);apply[0].setEnabled(false);}else apply[0].setEnabled(true);}});
        ScrollView scroll=new ScrollView(this);scroll.addView(fields);
        final AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Edit tags • "+songs.size()+" selected").setView(scroll).setNegativeButton("Cancel",null).setPositiveButton("Save permanently",null).create();
        dialog.setOnShowListener(new DialogInterface.OnShowListener(){public void onShow(DialogInterface d){dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(new View.OnClickListener(){public void onClick(View v){
            final Map<String,String> changes=new LinkedHashMap<>();for(int i=0;i<apply.length;i++)if(apply[i].isChecked())changes.put(TagWriter.FIELDS[i],values[i].getText().toString());
            final boolean filenameTitle=fromName.isChecked();if(changes.isEmpty()&&!filenameTitle){Toast.makeText(MainActivity.this,"Select fields to edit",Toast.LENGTH_SHORT).show();return;}
            new AlertDialog.Builder(MainActivity.this).setTitle("Write metadata to original files?").setMessage("The selected tags will be changed permanently on "+songs.size()+" selected files. Content is checked for genuine MP3 before writing; M4A/AAC and unsafe files are left untouched. Use Repair for damaged files.").setNegativeButton("Cancel",null).setPositiveButton("Save files",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){dialog.dismiss();requestWrite(songUris(songs),new Runnable(){public void run(){writeTags(songs,changes,filenameTitle);}});}}).show();
        }});}});dialog.show();
    }
    void writeTags(final List<SongStore.Song> songs,final Map<String,String> changes,final boolean filenameTitle){
        tagSaving=true;setBusy(true,"Saving tags in background…");
        worker.submit(new Runnable(){public void run(){
            final ArrayList<String> results=new ArrayList<>();int ok=0;for(int i=0;i<songs.size();i++){SongStore.Song s=songs.get(i);final int pos=i+1;runOnUiThread(new Runnable(){public void run(){workProgress("Saving "+pos+" / "+songs.size()+"…");}});
                try{tags.edit(s,changes,filenameTitle);try{store.put(SongStore.read(MainActivity.this,Uri.parse(s.id)));}catch(Exception ignored){}ok++;results.add("✓ "+s.name);}catch(Exception ex){results.add("✗ "+s.name+": "+ex.getMessage());}}
            store.save();final int success=ok;runOnUiThread(new Runnable(){public void run(){tagSaving=false;setBusy(false,"");refreshSongs();refreshRecovery();showReport("Saved "+success+" of "+songs.size(),results);}});
        }});
    }

    ArrayList<SongStore.Song> selectedSongs(){ArrayList<SongStore.Song> a=new ArrayList<>();for(String id:selected){SongStore.Song s=store.find(id);if(s!=null)a.add(s);}return a;}
    boolean bulkBusy(){return busy;}
    void fileToolsDialog(){
        final ArrayList<SongStore.Song> songs=selectedSongs();if(busy||songs.isEmpty())return;
        ArrayList<String> labels=new ArrayList<>();if(songs.size()==1)labels.add("Rename original file");labels.add("Bulk rename");labels.add("Delete original file"+(songs.size()==1?"":"s"));
        new AlertDialog.Builder(this).setTitle("File operations").setItems(labels.toArray(new String[0]),(d,which)->{
            String choice=labels.get(which);
            if(choice.equals("Rename original file"))renameFile(songs.get(0));
            else if(choice.equals("Bulk rename"))new BulkRename(this,songUris(songs)).open();
            else deleteFiles(songs);
        }).show();
    }
    void finishBulkRename(List<Uri> changed,List<String> report){
        worker.submit(()->{
            for(Uri uri:changed)try{if(store.find(uri.toString())!=null)store.put(SongStore.read(this,uri));}catch(Exception ignored){}
            store.save();runOnUiThread(()->{
                selected.clear();setBusy(false,"");refreshSongs();if(visual!=null)visual.refreshAfterRename();
                showReport("Bulk rename results",report);
            });
        });
    }
    void renameFile(final SongStore.Song song){
        final EditText name=new EditText(this);name.setSingleLine(true);name.setText(song.name);name.setSelection(0,Math.max(0,song.name.lastIndexOf('.')>0?song.name.lastIndexOf('.'):song.name.length()));
        final AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Rename original file").setView(name).setNegativeButton("Cancel",null).setPositiveButton("Rename",null).create();
        dialog.setOnShowListener(new DialogInterface.OnShowListener(){public void onShow(DialogInterface d){dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(new View.OnClickListener(){public void onClick(View v){
            final String value=name.getText().toString().trim();if(value.isEmpty()||value.contains("/")||value.contains("\\")||value.equals(".")||value.equals("..")){name.setError("Enter a valid filename");return;}
            int dot=song.name.lastIndexOf('.');String ext=dot<0?"":song.name.substring(dot);
            if(!ext.isEmpty()&&!value.toLowerCase(Locale.ROOT).endsWith(ext.toLowerCase(Locale.ROOT))){name.setError("Keep the original "+ext+" extension");return;}
            if(value.equals(song.name)){dialog.dismiss();return;}
            dialog.dismiss();requestWrite(Collections.singletonList(Uri.parse(song.id)),new Runnable(){public void run(){renameAuthorized(song,value);}});
        }});}});dialog.show();
    }
    void renameAuthorized(final SongStore.Song song,final String value){setBusy(true,"Renaming…");if(playback!=null)playback.setEditing(true);
            worker.submit(new Runnable(){public void run(){SongStore.Song updated=null;String error=null;try{
                Uri renamed=Uri.parse(song.id);if(mediaUri(renamed)){ContentValues cv=new ContentValues();cv.put(MediaStore.MediaColumns.DISPLAY_NAME,value);if(getContentResolver().update(renamed,cv,null,null)<=0)throw new java.io.IOException("Storage provider did not allow renaming");}else{renamed=DocumentsContract.renameDocument(getContentResolver(),renamed,value);if(renamed==null)throw new java.io.IOException("Storage provider did not allow renaming");hold(renamed,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);}
                try{updated=SongStore.read(MainActivity.this,renamed);}catch(Exception e){updated=SongStore.Song.load(song.json());updated.id=renamed.toString();updated.name=value;}
                store.renameSong(song.id,updated);
            }catch(Exception e){error=e.getMessage();}
                final SongStore.Song result=updated;final String failure=error;runOnUiThread(new Runnable(){public void run(){if(playback!=null){if(result!=null)playback.renamed(song.id,result.id);playback.setEditing(false);}if(result!=null){selected.remove(song.id);selected.add(result.id);}setBusy(false,"");refreshSongs();Toast.makeText(MainActivity.this,result!=null?"File renamed":"Rename failed: "+failure,Toast.LENGTH_LONG).show();}});}});
    }
    void deleteFiles(final ArrayList<SongStore.Song> songs){
        new AlertDialog.Builder(this).setTitle("Permanently delete "+songs.size()+" file"+(songs.size()==1?"":"s")+"?").setMessage("This deletes actual audio files from storage, not just from playlists. It cannot be undone here.").setNegativeButton("Cancel",null).setPositiveButton("Delete files",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){
            if(Build.VERSION.SDK_INT>=30){
                try{pendingDelete=songs;setBusy(true,"Waiting for Android deletion confirmation…");if(playback!=null)playback.setEditing(true);PendingIntent pi=MediaStore.createDeleteRequest(getContentResolver(),songUris(songs));startIntentSenderForResult(pi.getIntentSender(),DELETE_APPROVAL,null,0,0,0);}
                catch(Exception e){pendingDelete=null;if(playback!=null)playback.setEditing(false);setBusy(false,"");refreshSongs();showReport("Deletion not started",Collections.singletonList(e.getMessage()));}
            }else requestWrite(songUris(songs),new Runnable(){public void run(){deleteAuthorized(songs);}});
        }}).show();
    }
    void deleteAuthorized(final ArrayList<SongStore.Song> songs){
        setBusy(true,"Deleting files…");if(playback!=null)playback.setEditing(true);
        worker.submit(new Runnable(){public void run(){final ArrayList<String> removed=new ArrayList<>(),report=new ArrayList<>();
            int step=0;for(SongStore.Song song:songs){workProgress("Deleting "+(++step)+" / "+songs.size()+"…");try{Uri uri=Uri.parse(song.id);boolean ok=mediaUri(uri)?getContentResolver().delete(uri,null,null)>0:DocumentsContract.deleteDocument(getContentResolver(),uri);if(!ok)throw new java.io.IOException("Deletion not allowed");removed.add(song.id);report.add("Deleted: "+song.name);}catch(Exception e){report.add("Not deleted: "+song.name+" — "+e.getMessage());}}
            finishDeletion(songs.size(),removed,report);
        }});
    }
    void checkDeleted(final ArrayList<SongStore.Song> songs){
        worker.submit(new Runnable(){public void run(){ArrayList<String> removed=new ArrayList<>(),report=new ArrayList<>();for(SongStore.Song song:songs){if(!LibraryScanner.exists(MainActivity.this,Uri.parse(song.id))){removed.add(song.id);report.add("Deleted: "+song.name);}else report.add("Not deleted: "+song.name);}finishDeletion(songs.size(),removed,report);}});
    }
    void finishDeletion(final int total,final ArrayList<String> removed,final ArrayList<String> report){
        store.removeSongs(removed);runOnUiThread(new Runnable(){public void run(){if(playback!=null){playback.deleted(removed);playback.setEditing(false);}selected.removeAll(removed);setBusy(false,"");refreshSongs();showReport("Deleted "+removed.size()+" of "+total,report);}});
    }
    void audioToolsDialog(){
        final ArrayList<SongStore.Song> songs=selectedSongs();if(busy||songs.isEmpty())return;
        if(songs.size()==1)new AlertDialog.Builder(this).setTitle("Audio tools").setItems(new String[]{"Convert bitrate","Trim audio","Repair damaged audio","Read / edit lyrics"},new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){if(which==0)singleAudioDialog(songs,AudioProcessor.Kind.CONVERT);else if(which==1)singleAudioDialog(songs,AudioProcessor.Kind.TRIM);else if(which==2)repairSelected(songs);else openLyrics(songs.get(0));}}).show();
        else new AlertDialog.Builder(this).setTitle("Audio tools • "+songs.size()+" selected").setItems(new String[]{"Convert M4A to MP3 (separate files)","Merge into one MP3","Repair selected audio files"},new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){if(w==0)convertSelectedM4a(songs);else if(w==1)mergeDialog(songs);else repairSelected(songs);}}).show();
    }
    void convertSelectedM4a(List<SongStore.Song> songs){
        ArrayList<BatchMp3.Item> items=new ArrayList<>();
        for(SongStore.Song song:songs)if("m4a".equals(AudioCommand.extension(song.name)))items.add(new BatchMp3.Item(Uri.parse(song.id),song.name));
        if(items.isEmpty()){showReport("No M4A files selected",Collections.singletonList("Select M4A files in Music. Other formats are not changed."));return;}
        batchMp3Dialog(items,false,songs.size()-items.size());
    }
    void batchMp3Dialog(List<BatchMp3.Item> items,boolean video,int skipped){
        if(busy||pendingBatchMp3!=null||items.isEmpty())return;
        LinearLayout fields=column();pad(fields,17,9,17,8);
        fields.addView(text(items.size()+" separate MP3 files. Originals stay unchanged."+(skipped>0?" "+skipped+" non-M4A selections will be skipped.":""),14,INK,false));
        final Spinner bitrate=bitratePicker(fields);bitrate.setSelection(6);
        new AlertDialog.Builder(this).setTitle(video?"Extract MP3 from selected videos":"Convert selected M4A to MP3").setView(fields).setNegativeButton("Cancel",null).setPositiveButton("Choose output folder",(d,w)->{
            if(busy)return;
            BatchMp3 job=new BatchMp3(items,video,Integer.parseInt(bitrate.getSelectedItem().toString()));
            if(job.items.isEmpty()){showReport("No local files",Collections.singletonList("Select locally stored media."));return;}
            pendingBatchMp3=job;
            Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            try{startActivityForResult(intent,BATCH_MP3_FOLDER);}catch(Exception e){pendingBatchMp3=null;showReport("Folder chooser unavailable",Collections.singletonList("Originals unchanged."));}
        }).show();
    }
    void runBatchMp3(BatchMp3 job,Uri folder){
        if(busy){showReport("Conversion not started",Collections.singletonList("Another operation is running. Originals unchanged."));return;}
        if(visual!=null)visual.pauseVideo();
        setBusy(true,"Converting selected files offline…");
        worker.submit(()->{
            List<String> lines;
            try{lines=job.run(MainActivity.this,folder,msg->workProgress(msg));}
            catch(Exception e){lines=Collections.singletonList((e.getMessage()==null?"Conversion failed":e.getMessage())+"; originals unchanged.");}
            final List<String> result=lines;
            runOnUiThread(()->{if(isDestroyed()||isFinishing())return;setBusy(false,"");refreshSongs();showReport("Bulk MP3 conversion",result);scanNow();});
        });
    }
    void repairMenu(){
        if(busy)return;if(pendingRepair!=null){repairReadyDialog();return;}
        final ArrayList<SongStore.Song> songs=selectedSongs();
        String[] options=songs.isEmpty()?new String[]{"Choose files to repair"}:new String[]{"Repair "+songs.size()+" selected audio files","Choose other files to repair"};
        new AlertDialog.Builder(this).setTitle("Repair audio (lossless)").setItems(options,(d,w)->{if(!songs.isEmpty()&&w==0)repairSelected(songs);else pickRepairFiles();}).show();
    }
    void pickRepairFiles(){
        if(busy)return;
        Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);pick.setType("*/*");pick.addCategory(Intent.CATEGORY_OPENABLE);pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);pick.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try{startActivityForResult(pick,REPAIR_PICK);}catch(Exception e){showReport("File picker unavailable",Collections.singletonList("Select files from the Music library instead."));}
    }
    void repairPicked(Intent data){
        LinkedHashSet<Uri> uris=new LinkedHashSet<>();if(data.getData()!=null)uris.add(data.getData());ClipData clips=data.getClipData();if(clips!=null)for(int i=0;i<clips.getItemCount();i++){Uri u=clips.getItemAt(i).getUri();if(u!=null)uris.add(u);}
        ArrayList<RepairProcessor.Item> inputs=new ArrayList<>();for(Uri u:uris){if(!"content".equals(u.getScheme()))continue;String name="Audio";try(Cursor cur=getContentResolver().query(u,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){if(cur!=null&&cur.moveToFirst()&&!cur.isNull(0))name=cur.getString(0);}catch(Exception ignored){}inputs.add(new RepairProcessor.Item(u,name,null));}
        prepareRepair(inputs);
    }
    void repairSelected(List<SongStore.Song> songs){ArrayList<RepairProcessor.Item> inputs=new ArrayList<>();for(SongStore.Song s:songs)inputs.add(new RepairProcessor.Item(Uri.parse(s.id),s.name,s));prepareRepair(inputs);}
    void prepareRepair(final ArrayList<RepairProcessor.Item> inputs){
        if(busy||inputs.isEmpty())return;if(pendingRepair!=null){repairReadyDialog();return;}
        if(inputs.size()>50){showReport("Batch size",Collections.singletonList("Choose up to 50 files at a time to limit temporary storage. Repeat for more files."));return;}
        new AlertDialog.Builder(this).setTitle("Check "+inputs.size()+" audio files?").setMessage("Repair checks the true format and tries lossless recovery. Originals stay unchanged during checking. If damaged audio cannot be recovered and verified without re-encoding, it is skipped. Misplaced ID3 tags are preserved in separate metadata files.").setNegativeButton("Cancel",null).setPositiveButton("Check files",(d,w)->{
            setBusy(true,"Checking audio offline…");worker.submit(()->{
                try{final RepairProcessor.Result result=new RepairProcessor(MainActivity.this).prepareBatch(inputs,msg->workProgress(msg));runOnUiThread(()->{if(isFinishing()||isDestroyed()){result.cleanup();return;}pendingRepair=result;setBusy(false,"");refreshSongs();repairReadyDialog();});}
                catch(Exception e){final String error=e.getMessage();runOnUiThread(()->{setBusy(false,"");refreshSongs();showReport("Repair check failed",Collections.singletonList(error==null?"No changes made.":error));});}
            });}).show();
    }
    void repairReadyDialog(){
        if(pendingRepair==null||busy)return;final RepairProcessor.Result r=pendingRepair;StringBuilder msg=new StringBuilder();for(String line:r.reports)msg.append(line).append("\n");
        if(r.ready.isEmpty()){pendingRepair=null;r.cleanup();showReport("No repair output",r.reports);return;}
        boolean replace=true;for(RepairProcessor.Prepared p:r.ready)if(!p.overwriteAllowed)replace=false;
        AlertDialog.Builder dialog=new AlertDialog.Builder(this).setTitle(r.ready.size()+" verified repair"+(r.ready.size()==1?"":"s")).setMessage(msg.toString().trim()+"\n\nRecommended: save separate repaired copies. Originals have not been changed.").setNegativeButton("Discard",(d,w)->discardRepair()).setPositiveButton("Save copies",(d,w)->chooseRepairFolder());
        if(replace)dialog.setNeutralButton("Replace originals",(d,w)->confirmRepairReplace());
        AlertDialog alert=dialog.create();alert.setOnCancelListener(d->discardRepair());alert.show();
    }
    void chooseRepairFolder(){
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        try{startActivityForResult(i,REPAIR_FOLDER);}catch(Exception e){showReport("Folder chooser unavailable",Collections.singletonList("Repair output remains ready. Reopen Repair to retry."));}
    }
    void discardRepair(){if(pendingRepair!=null){pendingRepair.cleanup();pendingRepair=null;}}
    void saveRepairCopies(Uri folder){
        final RepairProcessor.Result r=pendingRepair;if(r==null||busy)return;pendingRepair=null;setBusy(true,"Saving separate repaired files…");
        worker.submit(()->{ArrayList<String> report=new ArrayList<>();RepairProcessor processor=new RepairProcessor(MainActivity.this);
            try{int step=0;for(RepairProcessor.Prepared p:r.ready){workProgress("Saving "+(++step)+" / "+r.ready.size()+"…");try{report.add("Saved: "+processor.saveCopy(p,folder));}catch(Exception e){report.add("Could not save "+p.item.name+": "+e.getMessage()+"; original kept.");}}}finally{r.cleanup();}
            runOnUiThread(()->{setBusy(false,"");refreshSongs();showReport("Repair copies",report);scanNow();});
        });
    }
    void confirmRepairReplace(){
        if(pendingRepair==null)return;final RepairProcessor.Result r=pendingRepair;for(RepairProcessor.Prepared p:r.ready)if(!p.overwriteAllowed){repairReadyDialog();return;}
        new AlertDialog.Builder(this).setTitle("Replace "+r.ready.size()+" original audio files?").setMessage("Only verified, fully decodable, same-format repairs can replace originals. A private recovery copy is retained until each write is verified. Saving separate copies is safer.").setNegativeButton("Cancel",(d,w)->repairReadyDialog()).setPositiveButton("Replace verified originals",(d,w)->{
            ArrayList<Uri> uris=new ArrayList<>();for(RepairProcessor.Prepared p:r.ready)uris.add(p.item.uri);
            requestWrite(uris,()->writeRepairOriginals(r));
        }).show();
    }
    void writeRepairOriginals(final RepairProcessor.Result r){
        if(pendingRepair!=r)return;pendingRepair=null;setBusy(true,"Replacing verified original files…");if(playback!=null)playback.setEditing(true);
        worker.submit(()->{ArrayList<String> report=new ArrayList<>();try{int step=0;for(RepairProcessor.Prepared p:r.ready){workProgress("Replacing "+(++step)+" / "+r.ready.size()+"…");try{if(!p.overwriteAllowed)throw new java.io.IOException("Replacement not allowed");tags.replaceOriginal(p.item.song,p.original,p.output);report.add("Repaired and verified: "+p.item.name);try{store.put(SongStore.read(MainActivity.this,p.item.uri));}catch(Exception ignored){}}catch(Exception e){report.add("Not replaced: "+p.item.name+" — "+e.getMessage());}}store.save();}finally{r.cleanup();}
            runOnUiThread(()->{if(playback!=null)playback.setEditing(false);setBusy(false,"");refreshSongs();refreshRecovery();showReport("Repair report",report);});
        });
    }
    Spinner bitratePicker(LinearLayout fields){
        TextView label=text("Output bitrate (kbps)",13,0xff425252,true);fields.addView(label);Spinner picker=new Spinner(this);ArrayAdapter<String>a=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,AudioCommand.BITRATES);picker.setAdapter(a);picker.setSelection(4);fields.addView(picker,new LinearLayout.LayoutParams(-1,dp(45)));return picker;
    }
    void singleAudioDialog(final ArrayList<SongStore.Song> songs,final AudioProcessor.Kind kind){
        final SongStore.Song song=songs.get(0);final boolean trim=kind==AudioProcessor.Kind.TRIM;
        LinearLayout fields=column();pad(fields,17,9,17,8);fields.addView(text(song.name,15,0xff253632,true));fields.addView(text("Duration: "+time(song.duration),12,0xff425252,false));
        final EditText start=new EditText(this),end=new EditText(this);if(trim){start.setSingleLine(true);start.setHint("Start: mm:ss or seconds");start.setText("0");fields.addView(start);end.setSingleLine(true);end.setHint("End: mm:ss or seconds");end.setText(String.format(Locale.ROOT,"%.3f",song.duration/1000.0));fields.addView(end);}
        final Spinner bitrate=bitratePicker(fields);
        fields.addView(text(trim?"Save a new MP3, or replace the original in its existing supported format. Lossless WAV/FLAC ignores bitrate.":"Convert to a new MP3 at your chosen bitrate, or replace an existing MP3.",12,0xff425252,false));
        final AlertDialog dlg=new AlertDialog.Builder(this).setTitle(trim?"Trim audio":"Convert bitrate").setView(fields).setNegativeButton("Cancel",null).setNeutralButton("Overwrite original",null).setPositiveButton("Save as new MP3",null).create();
        dlg.setOnShowListener(new DialogInterface.OnShowListener(){public void onShow(DialogInterface di){
            View.OnClickListener perform=new View.OnClickListener(){public void onClick(View v){
                final boolean overwrite=v==dlg.getButton(AlertDialog.BUTTON_NEUTRAL);Double from=null,to=null;
                if(trim){try{from=AudioCommand.seconds(start.getText().toString());to=AudioCommand.seconds(end.getText().toString());if(to<=from||song.duration>0&&to>song.duration/1000.0+.5)throw new NumberFormatException();}catch(Exception ex){end.setError("Enter a valid end time after start, within the track");return;}}
                int rate=Integer.parseInt(bitrate.getSelectedItem().toString());String ext=overwrite?AudioCommand.extension(song.name):"mp3";
                if(overwrite&&(ext.isEmpty()||!trim&&!ext.equals("mp3"))){Toast.makeText(MainActivity.this,"Use Save as new MP3 for this format.",Toast.LENGTH_LONG).show();return;}
                final AudioProcessor.Job job=new AudioProcessor.Job(kind,songs,rate,from,to,ext,overwrite);
                if(overwrite){new AlertDialog.Builder(MainActivity.this).setTitle("Replace original audio?").setMessage("This changes the original audio file permanently. A temporary recovery copy will be kept until the save has been verified.").setNegativeButton("Cancel",null).setPositiveButton("Replace",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){dlg.dismiss();requestWrite(Collections.singletonList(Uri.parse(song.id)),new Runnable(){public void run(){runAudio(job,Uri.parse(song.id));}});}}).show();}
                else{dlg.dismiss();createOutput(job);}
            }};
            dlg.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(perform);dlg.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener(perform);
        }});dlg.show();
    }
    void mergeDialog(final ArrayList<SongStore.Song> songs){
        LinearLayout fields=column();pad(fields,15,7,15,8);fields.addView(text("Choose output order. Original filenames and exact start times will be embedded as MP3 chapters.",13,0xff425252,false));
        ScrollView scroll=new ScrollView(this);final LinearLayout rows=column();scroll.addView(rows);fields.addView(scroll,new LinearLayout.LayoutParams(-1,dp(235)));
        redrawMerge(rows,songs);final Spinner bitrate=bitratePicker(fields);
        new AlertDialog.Builder(this).setTitle("Merge "+songs.size()+" tracks").setView(fields).setNegativeButton("Cancel",null).setPositiveButton("Save merged MP3",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){createOutput(new AudioProcessor.Job(AudioProcessor.Kind.MERGE,songs,Integer.parseInt(bitrate.getSelectedItem().toString()),null,null,"mp3",false));}}).show();
    }
    void redrawMerge(final LinearLayout rows,final ArrayList<SongStore.Song> songs){
        rows.removeAllViews();for(int i=0;i<songs.size();i++){
            final int index=i;LinearLayout r=row();TextView name=text((i+1)+". "+songs.get(i).display(),13,0xff253632,false);r.addView(name,new LinearLayout.LayoutParams(0,-2,1));Button up=new Button(this);up.setText("↑");up.setContentDescription("Move up");up.setEnabled(i>0);r.addView(up,new LinearLayout.LayoutParams(dp(42),dp(42)));Button down=new Button(this);down.setText("↓");down.setContentDescription("Move down");down.setEnabled(i+1<songs.size());r.addView(down,new LinearLayout.LayoutParams(dp(42),dp(42)));rows.addView(r);
            up.setOnClickListener(new View.OnClickListener(){public void onClick(View v){Collections.swap(songs,index,index-1);redrawMerge(rows,songs);}});
            down.setOnClickListener(new View.OnClickListener(){public void onClick(View v){Collections.swap(songs,index,index+1);redrawMerge(rows,songs);}});
        }
    }
    void extractVideoAudio(Uri source,String title){
        if(busy||pendingVideoAudio!=null)return;
        if(!VideoAudioExtract.local(source)){showReport("Extract MP3",Collections.singletonList("Choose a local video stored on this device."));return;}
        new AlertDialog.Builder(this).setTitle("Extract MP3").setMessage("Extract the first audio track at 192 kbps into a new MP3. The video and its metadata remain unchanged. You will choose where to save the verified copy.").setNegativeButton("Cancel",null).setPositiveButton("Extract",(d,w)->{
            if(busy)return;if(visual!=null)visual.pauseVideo();setBusy(true,"Preparing local video audio…");
            worker.submit(()->{VideoAudioExtract.Prepared made=null;String error=null;try{made=VideoAudioExtract.prepare(MainActivity.this,source,title,192,msg->workProgress(msg));}catch(Throwable e){error=e.getMessage()==null?e.getClass().getSimpleName():e.getMessage();}
                final VideoAudioExtract.Prepared output=made;final String failure=error;
                runOnUiThread(()->{if(isFinishing()||isDestroyed()){if(output!=null)output.cleanup();return;}setBusy(false,"");if(output==null){showReport("MP3 extraction failed",Collections.singletonList(failure==null?"No audio output; original video unchanged.":failure+"; original video unchanged."));return;}
                    pendingVideoAudio=output;Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("audio/mpeg").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,output.name).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                    try{startActivityForResult(intent,VIDEO_AUDIO_SAVE);}catch(Exception e){pendingVideoAudio=null;output.cleanup();showReport("Save unavailable",Collections.singletonList("Could not open the new-file picker. Original video unchanged."));}
                });
            });
        }).show();
    }
    void saveExtractedAudio(VideoAudioExtract.Prepared prepared,Uri target){
        if(busy){prepared.cleanup();showReport("MP3 not saved",Collections.singletonList("Another operation is running; original video unchanged."));return;}
        setBusy(true,"Saving and checking new MP3…");worker.submit(()->{String error=null;
            try{VideoAudioExtract.save(this,prepared,target);}catch(Throwable e){error=e.getMessage()==null?e.getClass().getSimpleName():e.getMessage();}finally{prepared.cleanup();}
            final String failure=error;runOnUiThread(()->{if(isDestroyed()||isFinishing())return;setBusy(false,"");showReport(failure==null?"MP3 saved":"MP3 not saved",Collections.singletonList(failure==null?"New MP3 saved and verified. Original video unchanged.":failure+"; original video unchanged."));if(failure==null)scanNow();});
        });
    }
    void createOutput(AudioProcessor.Job job){pendingAudio=job;Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("audio/mpeg").addCategory(Intent.CATEGORY_OPENABLE);intent.putExtra(Intent.EXTRA_TITLE,job.suggestedName());intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);startActivityForResult(intent,CREATE_AUDIO);}
    void runAudio(final AudioProcessor.Job job,final Uri destination){
        if(busy)return;setBusy(true,"Processing audio offline…");if(job.overwrite&&playback!=null)playback.setEditing(true);
        worker.submit(new Runnable(){public void run(){String problem=null;try{
            new AudioProcessor(MainActivity.this).run(job,destination);
            if(job.overwrite)try{SongStore.Song result=SongStore.read(MainActivity.this,destination);store.put(result);store.save();}catch(Exception ignored){}
        }catch(Throwable e){problem=e.getMessage()==null?e.getClass().getSimpleName():e.getMessage();}
            final String error=problem;runOnUiThread(new Runnable(){public void run(){if(job.overwrite&&playback!=null)playback.setEditing(false);setBusy(false,"");refreshSongs();refreshRecovery();showReport(error==null?"Audio saved":"Audio processing failed",Collections.singletonList(error==null?(job.overwrite?"Original file replaced and verified.":"New audio file saved and verified."):error));if(error==null&&!job.overwrite)scanNow();}});
        }});
    }
}
