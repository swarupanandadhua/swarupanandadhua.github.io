package in.swarupananda.music;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import com.mpatric.mp3agic.Mp3File;

/* No proprietary recordings: input is an ffmpeg-generated silent test signal.
 * JVM-only checks; real Android MediaStore/presentation still needs a device. */
public final class CoreRegression {
    static void check(boolean q,String m){if(!q)throw new AssertionError(m);}
    static void ff(String[] args)throws Exception{
        ArrayList<String> command=new ArrayList<>();command.add("ffmpeg");command.addAll(Arrays.asList(args));Process p=new ProcessBuilder(command).inheritIO().start();check(p.waitFor()==0,"ffmpeg execution failed");
    }
    public static void main(String[] args)throws Exception{
        File dir=new File(args[0]),source=new File(dir,"input.mp3"),next=new File(dir,"rewritten.mp3");
        byte[] original=Files.readAllBytes(source.toPath());
        QueueEngine q=new QueueEngine();q.set(Arrays.asList("a","b","a","c"),"b");check(q.base.size()==3&&q.current().equals("b"),"queue dedup/order");
        q.toggleShuffle();check(q.current().equals("b")&&new HashSet<>(q.order).size()==3,"shuffle preserves current");
        q.repeat=1;check(q.next(true).equals("b"),"repeat-one");q.repeat=2;check(q.next(false)!=null,"repeat-all");
        check(FolderNames.last("Music/Artist/Album/","Storage").equals("Album"),"folder final name");
        check(FolderNames.last("","SD card").equals("SD card"),"empty folder fallback");
        for(String x:Arrays.asList("mp3","m4a","aac","flac","wav","ogg","opus","amr"))check(MediaTypes.audio("test."+x,"application/octet-stream"),"audio extension "+x);
        for(String x:Arrays.asList("mp4","mkv","webm","3gp","mov","avi","ts"))check(MediaTypes.video("test."+x,"application/octet-stream"),"video extension "+x);
        for(String x:Arrays.asList("jpg","jpeg","png","webp","gif","heic","heif","avif","bmp"))check(MediaTypes.image("test."+x,"application/octet-stream"),"image extension "+x);
        check(MediaTypes.audio("unknown","audio/aac")&&!MediaTypes.audio("image.jpg","image/jpeg"),"MIME discovery");
        LinkedHashMap<String,String> edits=new LinkedHashMap<>();edits.put("title","পরীক্ষা");edits.put("artist","Test artist");
        TagWriter.rewrite(source,next,edits);check(Arrays.equals(original,Files.readAllBytes(source.toPath())),"source preserved");
        TagWriter.Parsed before=TagWriter.parse(source),after=TagWriter.parse(next);
        check(Arrays.equals(TagWriter.digestRange(source,before.start,before.end),TagWriter.digestRange(next,after.start,after.end)),"audio bitstream unchanged");
        Mp3File f=new Mp3File(next.getAbsolutePath());check(f.getId3v2Tag().getTitle().equals("পরীক্ষা"),"Unicode title");
        check(f.getId3v2Tag().getArtist().equals("Test artist"),"artist");
        check("untouched album".equals(f.getId3v2Tag().getAlbum()),"unselected album preserved");
        File snapshot=new File(dir,"snapshot.mp3");PlaybackSnapshot.beginWrite("same",source);PlaybackSnapshot.create("same",()->{throw new IOException("must use backup");},snapshot);PlaybackSnapshot.finishWrite("same",source);
        check(Arrays.equals(original,Files.readAllBytes(snapshot.toPath())),"concurrent edit playback snapshot reads intact backup");
        check(AudioCommand.seconds("1:02.5")==62.5,"time parser");
        File trim=new File(dir,"trim.mp3");ff(AudioCommand.single(source,trim,"mp3",96,0.1,0.6,false));TagWriter.validateAudio(trim);
        File flac1=new File(dir,"one.flac"),flac2=new File(dir,"two.flac");ff(AudioCommand.normalize(source,flac1,128));ff(AudioCommand.normalize(next,flac2,128));
        int rate=AudioCommand.mergeRate(128);long one=Mp3Chapters.flacSamples(flac1,rate,2),two=Mp3Chapters.flacSamples(flac2,rate,2);
        List<Mp3Chapters.Chapter> chapters=Arrays.asList(Mp3Chapters.fromSamples(0,one,rate,"first.mp3"),Mp3Chapters.fromSamples(one,two,rate,"second.mp3"));
        File meta=new File(dir,"chapters.txt"),merged=new File(dir,"merged.mp3");Mp3Chapters.writeMetadata(meta,chapters);ff(AudioCommand.mergeChaptered(Arrays.asList(flac1,flac2),meta,chapters,merged,128));
        List<Mp3Chapters.Chapter> found;try(InputStream in=new FileInputStream(merged)){found=Mp3Chapters.read(in);}check(found.size()==2,"two chapter frames");
        for(int i=0;i<2;i++)check(found.get(i).startMs==chapters.get(i).startMs&&found.get(i).title.equals(chapters.get(i).title),"sample-derived chapter "+i);
        check(Arrays.equals(original,Files.readAllBytes(source.toPath())),"original unchanged after tools");
        System.out.println("PASS queue/shuffle/repeat, folder labels, Unicode tag editing with preserved album+bitstream, concurrent edit snapshot, trimming and chaptered merge; no original modification.");
    }
}
