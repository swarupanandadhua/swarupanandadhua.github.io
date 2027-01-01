package in.swarupananda.music;

import android.app.*;
import android.content.*;
import android.media.*;
import android.media.session.*;
import android.net.Uri;
import android.os.*;
import java.util.*;
import java.io.*;
import java.util.concurrent.*;
import org.json.JSONArray;

public final class PlaybackService extends Service {
    public static final String PREV="svara.prev",NEXT="svara.next",TOGGLE="svara.toggle",STOP="svara.stop";
    static final String CHANNEL="music_playback";
    final QueueEngine queue=new QueueEngine();
    private MediaPlayer player;private AudioManager audio;private AudioFocusRequest focus;private MediaSession session;private SongStore store;
    private boolean prepared,preparing,playWhenReady,editing,started,hasFocus,resumeFocus,counted;
    private int resumePosition;private String error="";
    private final ExecutorService snapshotWorker=Executors.newSingleThreadExecutor();
    private Future<?> snapshotTask;private File activeSnapshot,snapshotDirectory;private volatile long openGeneration;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final IBinder binder=new LocalBinder();
    public final class LocalBinder extends Binder {PlaybackService get(){return PlaybackService.this;}}
    @Override public IBinder onBind(Intent intent){return binder;}
    public SongStore.Song song(){return store.find(queue.current());}
    public boolean playing(){try{return prepared&&player!=null&&player.isPlaying();}catch(Exception e){return false;}}
    public boolean preparing(){return preparing;}
    public boolean wantsPlayback(){return playing()||preparing&&playWhenReady;}
    public boolean shuffle(){return queue.shuffle;}
    public int repeat(){return queue.repeat;}
    public String error(){return error;}
    public int duration(){if(prepared&&player!=null)try{return player.getDuration();}catch(Exception ignored){}SongStore.Song s=song();return s==null?0:(int)Math.min(Integer.MAX_VALUE,s.duration);}
    public int position(){if(prepared&&player!=null)try{return player.getCurrentPosition();}catch(Exception ignored){}return resumePosition;}
    private final BroadcastReceiver noisy=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){pause();}};
    private final AudioManager.OnAudioFocusChangeListener focusListener=new AudioManager.OnAudioFocusChangeListener(){@Override public void onAudioFocusChange(int change){handler.post(new Runnable(){@Override public void run(){handleFocus(change);}});}};
    private final Runnable ticker=new Runnable(){@Override public void run(){if(playing())persist();handler.postDelayed(this,4000);}};
    @Override public void onCreate(){
        super.onCreate();store=SongStore.get(this);audio=(AudioManager)getSystemService(AUDIO_SERVICE);restore();
        snapshotDirectory=new File(getCacheDir(),"playback-snapshots");snapshotDirectory.mkdirs();
        File[] stale=snapshotDirectory.listFiles();if(stale!=null)for(File f:stale)if(f.isFile())f.delete();
        focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()).setOnAudioFocusChangeListener(focusListener,handler).setWillPauseWhenDucked(true).build();
        session=new MediaSession(this,"SangeetMusic");
        session.setCallback(new MediaSession.Callback(){
            @Override public void onPlay(){play();}
            @Override public void onPause(){pause();}
            @Override public void onStop(){stopPlayer();}
            @Override public void onSkipToNext(){next();}
            @Override public void onSkipToPrevious(){previous();}
            @Override public void onSeekTo(long pos){seek((int)pos);}
        });
        session.setActive(true);
        audio=(AudioManager)getSystemService(AUDIO_SERVICE);
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(noisy,filter);
        NotificationChannel channel=new NotificationChannel(CHANNEL,"Music playback",NotificationManager.IMPORTANCE_LOW);
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
        handler.post(ticker);refresh();
    }
    @Override public int onStartCommand(Intent i,int flags,int id){
        started=true;String a=i==null?null:i.getAction();
        if(PREV.equals(a))previous();else if(NEXT.equals(a))next();else if(TOGGLE.equals(a))toggle();else if(STOP.equals(a))stopPlayer();
        return START_NOT_STICKY;
    }
    private void restore(){
        try{
            android.content.SharedPreferences p=getSharedPreferences("playback",MODE_PRIVATE);
            JSONArray base=new JSONArray(p.getString("queue","[]"));ArrayList<String> ids=new ArrayList<>();for(int i=0;i<base.length();i++){String s=base.getString(i);if(store.find(s)!=null)ids.add(s);}
            queue.shuffle=p.getBoolean("shuffle",false);queue.repeat=p.getInt("repeat",0);queue.set(ids,p.getString("current",null));resumePosition=p.getInt("position",0);
        }catch(Exception ignored){}
    }
    private void persist(){String s=queue.current();getSharedPreferences("playback",MODE_PRIVATE).edit().putString("queue",new JSONArray(queue.base).toString()).putString("current",s).putInt("position",position()).putBoolean("shuffle",queue.shuffle).putInt("repeat",queue.repeat).apply();}
    public void playQueue(List<String> ids,String id){if(editing)return;if(ids.isEmpty())return;queue.set(ids,id);resumePosition=0;open(true);}
    public void play(){if(editing)return;if(queue.current()==null)return;if(preparing){playWhenReady=true;refresh();return;}if(!prepared||player==null){open(true);return;}if(playing())return;playWhenReady=true;if(!enterForeground()){playWhenReady=false;return;}if(requestFocus()){try{startMusic();}catch(Exception e){error="Unable to start playback";}}else playWhenReady=false;refresh();persist();}
    public void toggle(){if(playing()||preparing&&playWhenReady)pause();else play();}
    public void pause(){playWhenReady=false;resumeFocus=false;if(playing())try{player.pause();}catch(Exception ignored){}resumePosition=position();abandonFocus();persist();refresh();}
    public void stopPlayer(){pause();release();resumePosition=0;persist();stopForeground(STOP_FOREGROUND_REMOVE);started=false;stopSelf();refresh();}
    public void seek(int millis){int ms=Math.max(0,Math.min(millis,duration()));resumePosition=ms;if(prepared&&player!=null)try{player.seekTo(ms);}catch(Exception ignored){}persist();refresh();}
    public void toggleShuffle(){queue.toggleShuffle();persist();refresh();}
    public void cycleRepeat(){queue.repeat=(queue.repeat+1)%3;persist();refresh();}
    public void next(){advance(false);}
    public void previous(){if(editing)return;if(position()>3000){seek(0);return;}String id=queue.previous();if(id!=null){resumePosition=0;open(true);}}
    private void advance(boolean automatic){
        if(editing)return;
        if(automatic&&queue.repeat==1&&prepared&&player!=null){try{player.seekTo(0);counted=false;startMusic();persist();refresh();return;}catch(Exception ignored){}}
        String id=queue.next(automatic);
        if(id==null){release();playWhenReady=false;resumePosition=0;abandonFocus();persist();stopForeground(STOP_FOREGROUND_REMOVE);started=false;stopSelf();refresh();return;}
        resumePosition=0;open(true);
    }
    public void setEditing(boolean value){editing=value;if(value){pause();release();persist();refresh();}}
    private boolean enterForeground(){
        try{
            // Activity starts this service before requesting playback; notification remains during playback.
            if(!started){startService(new Intent(this,PlaybackService.class));started=true;}
            if(Build.VERSION.SDK_INT>=29)startForeground(101,notification(),android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(101,notification());
            return true;
        }catch(Exception e){error="Unable to start background playback";refresh();return false;}
    }
    private boolean requestFocus(){if(hasFocus)return true;int result=audio.requestAudioFocus(focus);hasFocus=result==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;if(!hasFocus)error="Audio is in use by another app";return hasFocus;}
    private void abandonFocus(){if(hasFocus){audio.abandonAudioFocusRequest(focus);hasFocus=false;}}
    private void handleFocus(int change){
        if(change==AudioManager.AUDIOFOCUS_GAIN){hasFocus=true;if(resumeFocus&&!editing){resumeFocus=false;play();}}
        else if(change==AudioManager.AUDIOFOCUS_LOSS){pause();}
        else if(change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT||change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK){
            resumeFocus=playing();if(playing())try{player.pause();}catch(Exception ignored){}playWhenReady=false;persist();refresh();
        }
    }
    private void open(boolean play){
        if(editing)return;release();final SongStore.Song song=song();if(song==null){refresh();return;}
        error="";playWhenReady=play;preparing=true;
        if(play&&!enterForeground()){preparing=false;return;}
        final long generation=++openGeneration;
        final String id=song.id;final Uri uri=Uri.parse(id);
        try{
            snapshotTask=snapshotWorker.submit(new Runnable(){@Override public void run(){
                File snapshot=null;try{
                    snapshot=File.createTempFile("track-",".audio",snapshotDirectory);
                    PlaybackSnapshot.create(id,new PlaybackSnapshot.Source(){public InputStream open()throws IOException{return getContentResolver().openInputStream(uri);}},snapshot);
                    if(generation!=openGeneration||Thread.currentThread().isInterrupted()){snapshot.delete();return;}
                    final File result=snapshot;
                    handler.post(new Runnable(){public void run(){
                        if(generation!=openGeneration){result.delete();return;}
                        snapshotTask=null;activeSnapshot=result;prepareSnapshot(result);
                    }});
                }catch(final Exception failure){
                    if(snapshot!=null)snapshot.delete();
                    if(generation!=openGeneration)return;
                    handler.post(new Runnable(){public void run(){if(generation!=openGeneration)return;snapshotTask=null;error="Unable to prepare audio. Check file access and available storage.";release();abandonFocus();refresh();}});
                }
            }});
            refresh();persist();
        }catch(Exception e){error="Cannot prepare audio";release();abandonFocus();refresh();}
    }
    private void prepareSnapshot(File snapshot){
        try{
            // Inspect actual container/track via platform extractor, not filename.
            MediaExtractor extractor=new MediaExtractor();boolean hasAudio=false;
            try(FileInputStream in=new FileInputStream(snapshot)){extractor.setDataSource(in.getFD());for(int i=0;i<extractor.getTrackCount();i++){String mime=extractor.getTrackFormat(i).getString(MediaFormat.KEY_MIME);if(mime!=null&&mime.startsWith("audio/"))hasAudio=true;}}
            finally{extractor.release();}
            if(!hasAudio)throw new IOException("No audio stream supported by this device");
            final MediaPlayer mp=new MediaPlayer();player=mp;
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            mp.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            try(FileInputStream in=new FileInputStream(snapshot)){mp.setDataSource(in.getFD());}
            mp.setOnPreparedListener(new MediaPlayer.OnPreparedListener(){@Override public void onPrepared(MediaPlayer m){if(player!=m)return;prepared=true;preparing=false;if(resumePosition>0&&resumePosition<m.getDuration())m.seekTo(resumePosition);if(playWhenReady&&requestFocus())startMusic();else playWhenReady=false;refresh();persist();}});
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener(){@Override public void onCompletion(MediaPlayer m){if(player==m)advance(true);}});
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener(){@Override public boolean onError(MediaPlayer m,int what,int extra){if(player==m){error="Cannot play this audio. Codec may be unsupported or file damaged; use Repair audio.";release();abandonFocus();refresh();}return true;}});
            mp.prepareAsync();refresh();persist();
        }catch(Exception e){error="Cannot open this audio on this device. Check codec or use Repair audio.";release();abandonFocus();refresh();}
    }
    private void startMusic(){if(player==null)return;player.start();if(!counted){counted=true;store.recordPlay(queue.current());}}
    public void renamed(String old,String next){
        for(int i=0;i<queue.base.size();i++)if(queue.base.get(i).equals(old))queue.base.set(i,next);
        for(int i=0;i<queue.order.size();i++)if(queue.order.get(i).equals(old))queue.order.set(i,next);
        persist();refresh();
    }
    public void retainAvailable(Set<String> ids){ArrayList<String> removed=new ArrayList<>();for(String id:queue.base)if(!ids.contains(id))removed.add(id);if(removed.isEmpty())return;if(removed.contains(queue.current())){pause();release();}deleted(removed);}
    public void deleted(Collection<String> ids){
        String current=queue.current();boolean removed=ids.contains(current);
        queue.base.removeAll(ids);queue.order.removeAll(ids);
        queue.index=queue.order.isEmpty()?-1:!removed&&current!=null?Math.max(0,queue.order.indexOf(current)):Math.min(Math.max(0,queue.index),queue.order.size()-1);
        if(removed)resumePosition=0;persist();refresh();
    }
    private void release(){
        openGeneration++;Future<?> pending=snapshotTask;snapshotTask=null;if(pending!=null)pending.cancel(true);
        counted=false;MediaPlayer old=player;player=null;prepared=false;preparing=false;if(old!=null)try{old.release();}catch(Exception ignored){}
        File cached=activeSnapshot;activeSnapshot=null;if(cached!=null)cached.delete();
    }
    private PendingIntent control(String action,int n){return PendingIntent.getService(this,n,new Intent(this,PlaybackService.class).setAction(action),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    private Notification notification(){
        SongStore.Song s=song();String title=s==null?getString(R.string.app_name):s.display();String subtitle=s==null?"":s.sub();
        PendingIntent launch=PendingIntent.getActivity(this,1,new Intent(this,MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this,CHANNEL).setContentTitle(title).setContentText(preparing?"Loading…":subtitle).setSmallIcon(R.drawable.ic_music).setContentIntent(launch)
            .setVisibility(Notification.VISIBILITY_PUBLIC).setOnlyAlertOnce(true).setOngoing(playing()||preparing)
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_previous,"Previous",control(PREV,2)).build())
            .addAction(new Notification.Action.Builder(wantsPlayback()?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,wantsPlayback()?"Pause":"Play",control(TOGGLE,3)).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_next,"Next",control(NEXT,4)).build())
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2)).build();
    }
    private void refresh(){
        SongStore.Song s=song();boolean isPlaying=playing();
        MediaMetadata.Builder mb=new MediaMetadata.Builder();if(s!=null){mb.putString(MediaMetadata.METADATA_KEY_TITLE,s.display());mb.putString(MediaMetadata.METADATA_KEY_ARTIST,s.artist);mb.putString(MediaMetadata.METADATA_KEY_ALBUM,s.album);mb.putLong(MediaMetadata.METADATA_KEY_DURATION,duration());}
        session.setMetadata(mb.build());
        int state=preparing?PlaybackState.STATE_BUFFERING:isPlaying?PlaybackState.STATE_PLAYING:s==null?PlaybackState.STATE_NONE:PlaybackState.STATE_PAUSED;
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SKIP_TO_NEXT|PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_SEEK_TO|PlaybackState.ACTION_STOP).setState(state,position(),isPlaying?1:0).build());
        if(started){try{getSystemService(NotificationManager.class).notify(101,notification());}catch(Exception ignored){}}
    }
    @Override public void onDestroy(){persist();release();snapshotWorker.shutdownNow();handler.removeCallbacksAndMessages(null);abandonFocus();try{unregisterReceiver(noisy);}catch(Exception ignored){}session.release();super.onDestroy();}
}
