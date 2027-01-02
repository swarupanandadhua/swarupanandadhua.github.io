package in.swarupananda.music;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
/** Host regression for local rating, album, viewer order and actual FFmpeg extraction. */
public final class MediaFeatureRegression {
    static void check(boolean ok,String message){if(!ok)throw new AssertionError(message);}
    static void run(String... command)throws Exception{
        Process p=new ProcessBuilder(command).redirectErrorStream(true).start();String text=new String(p.getInputStream().readAllBytes(),java.nio.charset.StandardCharsets.UTF_8);
        if(p.waitFor()!=0)throw new IOException(Arrays.toString(command)+"\n"+text);
    }
    static String output(String... command)throws Exception{
        Process p=new ProcessBuilder(command).redirectErrorStream(true).start();String text=new String(p.getInputStream().readAllBytes(),java.nio.charset.StandardCharsets.UTF_8);
        if(p.waitFor()!=0)throw new IOException(Arrays.toString(command)+"\n"+text);return text;
    }
    static int runStatus(String... command)throws Exception{
        Process p=new ProcessBuilder(command).redirectErrorStream(true).start();p.getInputStream().readAllBytes();return p.waitFor();
    }
    static String[] ff(String[] args){String[] result=new String[args.length+1];result[0]="ffmpeg";System.arraycopy(args,0,result,1,args.length);return result;}
    static byte[] hash(File f)throws Exception{return MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(f.toPath()));}
    public static void main(String[] args)throws Exception{
        int r=0;r=MediaPreferenceState.toggle(r,1);check(r==1,"like");r=MediaPreferenceState.toggle(r,-1);check(r==-1,"dislike replaces like");r=MediaPreferenceState.toggle(r,-1);check(r==0,"same tap clears");
        check(MediaPreferenceState.matches(1,0)&&MediaPreferenceState.matches(1,1)&&!MediaPreferenceState.matches(-1,1),"filter");
        check(MediaPreferenceState.normalize(22)==0,"invalid persisted rating normalized");
        List<String> order=Arrays.asList("a","b","c","d");
        check("c".equals(MediaPreferenceState.successor(order,"b",new HashSet<>(Arrays.asList("b")))),"next photo");
        check("d".equals(MediaPreferenceState.successor(order,"b",new HashSet<>(Arrays.asList("b","c")))),"skip deleted next");
        check("c".equals(MediaPreferenceState.successor(order,"d",new HashSet<>(Arrays.asList("d")))),"previous if last");
        check(MediaPreferenceState.successor(order,"a",new HashSet<>(order))==null,"empty gallery");
        check(MediaPreferenceState.successor(order,"manual",new HashSet<>())==null,"unindexed source no arbitrary jump");
        AlbumMembership photos=new AlbumMembership(),videos=new AlbumMembership();
        check(photos.create("Trip")&&videos.create("Trip"),"separate namespaces");
        check(photos.members("Trip").isEmpty(),"empty album");
        check(!photos.create("trip")&&!photos.create("bad/name")&&!photos.create("   "),"reject duplicate/invalid");
        photos.add("Trip",Arrays.asList("media://a","media://b","media://a"));check(photos.members("Trip").size()==2,"unique album reference");
        photos.remap("media://a","media://c");check(photos.has("Trip","media://c")&&!photos.has("Trip","media://a"),"rename identity");
        check(photos.rename("Trip","Holiday")&&photos.contains("Holiday"),"rename album");
        photos.remove("Holiday",Arrays.asList("media://b"));check(photos.members("Holiday").size()==1,"remove reference");
        photos.removeMedia("media://c");check(photos.members("Holiday").isEmpty(),"permanent deletion removes references");
        photos.deleteAlbum("Holiday");check(photos.names().isEmpty()&&videos.contains("Trip"),"album removal independent; video album persists");
        check(AudioCommand.extractedName("বাংলা/clip.mp4").equals("বাংলা_clip-audio.mp3"),"safe Unicode MP3 name");
        check(AudioCommand.extractedName(".mp4").equals(".mp4-audio.mp3"),"nonempty source name");
        File dir=new File(args[0]);File in=new File(dir,"synthetic.mp4"),out=new File(dir,"extracted.mp3"),silent=new File(dir,"silent.mp4"),none=new File(dir,"no-audio.mp3");
        // Non-musical diagnostic test tones on two independent audio tracks. No licensed media.
        run("ffmpeg","-hide_banner","-loglevel","error","-f","lavfi","-i","color=c=blue:s=64x64:r=10:d=2","-f","lavfi","-i","sine=frequency=440:duration=2","-f","lavfi","-i","sine=frequency=880:duration=2","-map","0:v","-map","1:a","-map","2:a","-c:v","mpeg4","-c:a","aac","-y",in.getAbsolutePath());
        byte[] before=hash(in);
        String[] command=AudioCommand.extractVideo(in,out,192);
        check(Arrays.asList(command).contains("0:a:0")&&Arrays.asList(command).contains("-vn"),"only first audio explicit");
        run(ff(command));check(Arrays.equals(before,hash(in)),"source unchanged");check(out.length()>0,"MP3 nonempty");AudioIntegrity.validateMp3(out);
        String probe=output("ffprobe","-v","error","-show_entries","stream=codec_name,codec_type","-of","csv=p=0",out.getAbsolutePath()).trim();
        check(probe.equals("mp3,audio"),"exact one MP3 audio stream: "+probe);
        double duration=Double.parseDouble(output("ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",out.getAbsolutePath()).trim());check(duration>1.9&&duration<2.2,"duration "+duration);
        run("ffmpeg","-v","error","-xerror","-i",out.getAbsolutePath(),"-f","null","-");
        File pcm=new File(dir,"tone.pcm");run("ffmpeg","-v","error","-i",out.getAbsolutePath(),"-f","s16le","-ac","1","-ar","8000","-y",pcm.getAbsolutePath());
        byte[] bytes=Files.readAllBytes(pcm.toPath());int crossings=0,prev=0;for(int i=0;i+1<bytes.length;i+=2){int sample=(short)((bytes[i]&255)|((bytes[i+1]&255)<<8));if(sample>0&&prev<=0)crossings++;prev=sample;}double hz=crossings/(bytes.length/16000.0);
        check(hz>420&&hz<460,"first diagnostic tone approximately 440Hz, found "+hz);
        run("ffmpeg","-v","error","-f","lavfi","-i","color=s=64x64:r=10:d=1","-c:v","mpeg4","-an","-y",silent.getAbsolutePath());
        byte[] silentHash=hash(silent);check(runStatus(ff(AudioCommand.extractVideo(silent,none,192)))!=0,"silent video must fail rather than create bogus MP3");
        check(!none.exists()||none.length()==0,"no misleading audio result");check(Arrays.equals(silentHash,hash(silent)),"silent original unchanged");
        File m4a=new File(dir,"বাংলা song.m4a"),mp3=new File(dir,"বাংলা song.mp3");
        run("ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=620:duration=1.7","-c:a","aac","-metadata","title=Diagnostic","-metadata","artist=Fixture","-y",m4a.getAbsolutePath());
        byte[] sourceHash=hash(m4a);
        run(ff(AudioCommand.convertM4a(m4a,mp3,192)));
        AudioIntegrity.validateMp3(mp3);
        check(Arrays.equals(sourceHash,hash(m4a)),"M4A original unchanged");
        check(output("ffprobe","-v","error","-show_entries","stream=codec_name,codec_type","-of","csv=p=0",mp3.getAbsolutePath()).trim().equals("mp3,audio"),"M4A output exact MP3 stream");
        String tags=output("ffprobe","-v","error","-show_entries","format_tags=title,artist","-of","default=nw=1",mp3.getAbsolutePath());
        check(tags.contains("Diagnostic")&&tags.contains("Fixture"),"M4A compatible metadata");
        run("ffmpeg","-v","error","-xerror","-i",mp3.getAbsolutePath(),"-f","null","-");
        check(AudioCommand.batchName("বাংলা song.M4A",false).equals("বাংলা song.mp3"),"M4A batch name");
        check(AudioCommand.batchName("clip.mp4",true).equals("clip-audio.mp3"),"MP4 batch name");
        File broken=new File(dir,"broken.m4a"),bad=new File(dir,"bad.mp3");Files.write(broken.toPath(),new byte[]{1,2,3,4});
        check(runStatus(ff(AudioCommand.convertM4a(broken,bad,192)))!=0,"broken M4A fails");
        check(!bad.exists()||bad.length()==0,"no false output");
        System.out.println("Media features: rating + successor + album state, local first-track MP3 conversion, duration and decode, unchanged source, no-audio failure PASS");
    }
}
