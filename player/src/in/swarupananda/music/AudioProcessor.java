package in.swarupananda.music;
import android.content.*;
import android.net.Uri;
import android.media.MediaMetadataRetriever;
import java.io.*;
import java.util.*;
import com.arthenica.ffmpegkit.*;

final class AudioProcessor {
    enum Kind{CONVERT,MERGE,TRIM}
    static final class Job{
        final Kind kind;final List<SongStore.Song> songs;final int bitrate;final Double start,end;final String extension;final boolean overwrite;
        Job(Kind kind,List<SongStore.Song> songs,int bitrate,Double start,Double end,String extension,boolean overwrite){
            this.kind=kind;this.songs=new ArrayList<>(songs);this.bitrate=bitrate;this.start=start;this.end=end;this.extension=extension;this.overwrite=overwrite;
        }
        String suggestedName(){
            if(kind==Kind.MERGE)return "Merged audio.mp3";
            String name=songs.get(0).name;int d=name.lastIndexOf('.');if(d>0)name=name.substring(0,d);
            return name+(kind==Kind.TRIM?"-trimmed":"-"+bitrate+"k")+"."+extension;
        }
    }
    final Context context;final TagTransactions transactions;
    AudioProcessor(Context c){context=c;transactions=new TagTransactions(c);}
    void execute(String[] args)throws Exception{
        FFmpegSession session=FFmpegKit.executeWithArguments(args);
        if(!ReturnCode.isSuccess(session.getReturnCode())){
            String logs=session.getOutput();if(logs==null)logs="";logs=logs.trim();if(logs.length()>550)logs=logs.substring(logs.length()-550);
            throw new IOException("Audio processing failed"+(logs.isEmpty()?"":": "+logs));
        }
    }
    void run(Job job,Uri destination)throws Exception{
        ArrayList<File> files=new ArrayList<>(),normalized=new ArrayList<>();File out=null,chaptersFile=null;
        try{
            out=File.createTempFile("audio-out-","."+job.extension,context.getCacheDir());
            if(job.kind==Kind.MERGE){
                long samples=0;int rate=AudioCommand.mergeRate(job.bitrate);
                List<Mp3Chapters.Chapter> chapters=new ArrayList<>();
                for(SongStore.Song song:job.songs){
                    File in=File.createTempFile("audio-in-",".bin",context.getCacheDir());files.add(in);transactions.saveOriginal(Uri.parse(song.id),in);
                    File lossless=File.createTempFile("normalized-",".flac",context.getCacheDir());normalized.add(lossless);
                    execute(AudioCommand.normalize(in,lossless,job.bitrate));in.delete();
                    long count=Mp3Chapters.flacSamples(lossless,rate,2);chapters.add(Mp3Chapters.fromSamples(samples,count,rate,song.name));samples+=count;
                }
                chaptersFile=File.createTempFile("chapters-",".txt",context.getCacheDir());Mp3Chapters.writeMetadata(chaptersFile,chapters);
                execute(AudioCommand.mergeChaptered(normalized,chaptersFile,chapters,out,job.bitrate));
                List<Mp3Chapters.Chapter> written;
                try(InputStream stream=new FileInputStream(out)){written=Mp3Chapters.read(stream);}
                if(written.size()!=chapters.size())throw new IOException("Could not verify merged MP3 chapter markers");
                for(int i=0;i<chapters.size();i++){
                    Mp3Chapters.Chapter expected=chapters.get(i),actual=written.get(i);
                    if(actual.startMs!=expected.startMs||!actual.title.equals(expected.title))throw new IOException("Merged chapter verification failed");
                }
            }else{
                SongStore.Song song=job.songs.get(0);File in=File.createTempFile("audio-in-",".bin",context.getCacheDir());files.add(in);transactions.saveOriginal(Uri.parse(song.id),in);
                execute(AudioCommand.single(in,out,job.extension,job.bitrate,job.start,job.end,song.mp3()));
            }
            if(out.length()==0)throw new IOException("Empty audio output");
            if(job.extension.equals("mp3"))TagWriter.validateAudio(out);
            MediaMetadataRetriever r=new MediaMetadataRetriever();try{r.setDataSource(out.getAbsolutePath());String duration=r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);if(duration==null||Long.parseLong(duration)<=0)throw new IOException("Output audio could not be verified");}finally{r.release();}
            if(job.overwrite){
                if(job.songs.size()!=1)throw new IOException("Only one original can be replaced");
                transactions.replaceOriginal(job.songs.get(0),files.get(0),out);
            }else{
                for(SongStore.Song s:job.songs)if(s.id.equals(destination.toString()))throw new IOException("Choose a different file or use the explicit overwrite option");
                transactions.write(destination,out);
            }
        }finally{for(File f:files)f.delete();for(File f:normalized)f.delete();if(chaptersFile!=null)chaptersFile.delete();if(out!=null)out.delete();}
    }
}
