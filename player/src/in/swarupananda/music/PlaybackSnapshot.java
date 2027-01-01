package in.swarupananda.music;

import java.io.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * A playback stream never observes a partially overwritten original.
 * Only the reader and writer of the same URI coordinate; unrelated songs
 * may be loaded and played without waiting for metadata edits.
 */
final class PlaybackSnapshot {
    interface Source { InputStream open() throws IOException; }
    private static final class Entry {File backup;}
    private static final ConcurrentHashMap<String,Entry> entries=new ConcurrentHashMap<>();
    private static Entry entry(String key){Entry created=new Entry();Entry old=entries.putIfAbsent(key,created);return old==null?created:old;}

    static void create(String key,Source source,File output)throws IOException {
        Entry e=entry(key);
        synchronized(e){
            // When a provider is being truncated/re-written, use its intact
            // pre-write copy. Otherwise hold the per-file lock while copying
            // so a pending writer cannot begin truncation midway.
            try(InputStream in=e.backup==null?source.open():new FileInputStream(e.backup);
                FileOutputStream out=new FileOutputStream(output)){
                if(in==null)throw new IOException("Unable to access audio");
                byte[] buf=new byte[128*1024];int n;
                while((n=in.read(buf))!=-1){
                    if(Thread.currentThread().isInterrupted())throw new InterruptedIOException("Playback request cancelled");
                    out.write(buf,0,n);
                }
                out.flush();
            }catch(IOException ex){output.delete();throw ex;}
        }
        if(output.length()==0){output.delete();throw new IOException("Audio file is empty");}
    }
    static void beginWrite(String key,File backup)throws IOException {
        Entry e=entry(key);
        synchronized(e){
            if(e.backup!=null)throw new IOException("Another save is already active for this file");
            if(!backup.isFile()||backup.length()==0)throw new IOException("Original backup is unavailable");
            e.backup=backup;
        }
    }
    static void finishWrite(String key,File backup) {
        Entry e=entry(key);
        synchronized(e){if(backup.equals(e.backup))e.backup=null;}
        // A snapshot that was using backup has finished before this returns.
        // The caller may now delete that backup.
    }
}
