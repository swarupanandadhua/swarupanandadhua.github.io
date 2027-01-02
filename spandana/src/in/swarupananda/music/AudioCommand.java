package in.swarupananda.music;

import java.util.*;
import java.io.File;

/** Builds explicit FFmpeg argument arrays; no shell or remote input. */
final class AudioCommand {
    static final String[] BITRATES={"32","48","64","96","128","160","192","256","320"};
    static String extension(String name){
        int dot=name.lastIndexOf('.');String ext=dot<0?"":name.substring(dot+1).toLowerCase(Locale.ROOT);
        return Arrays.asList("mp3","m4a","aac","wav","flac","ogg","opus").contains(ext)?ext:"";
    }
    static List<String> prefix(){return new ArrayList<>(Arrays.asList("-hide_banner","-loglevel","error","-nostdin","-y","-protocol_whitelist","file,pipe,crypto,data"));}
    static void codec(List<String> args,String ext,int bitrate){
        switch(ext){
            case "mp3":args.addAll(Arrays.asList("-c:a","libmp3lame","-b:a",bitrate+"k","-id3v2_version","3","-f","mp3"));break;
            case "m4a":args.addAll(Arrays.asList("-c:a","aac","-b:a",bitrate+"k","-movflags","+faststart","-f","ipod"));break;
            case "aac":args.addAll(Arrays.asList("-c:a","aac","-b:a",bitrate+"k","-f","adts"));break;
            case "wav":args.addAll(Arrays.asList("-c:a","pcm_s16le","-f","wav"));break;
            case "flac":args.addAll(Arrays.asList("-c:a","flac","-f","flac"));break;
            case "ogg":args.addAll(Arrays.asList("-c:a","libvorbis","-b:a",bitrate+"k","-f","ogg"));break;
            case "opus":args.addAll(Arrays.asList("-c:a","libopus","-b:a",bitrate+"k","-f","opus"));break;
            default:throw new IllegalArgumentException("Unsupported output format");
        }
    }
    static String[] single(File input,File output,String outputExt,int bitrate,Double start,Double end,boolean cover){
        List<String>a=prefix();a.addAll(Arrays.asList("-i",input.getAbsolutePath()));
        if(start!=null&&end!=null){a.addAll(Arrays.asList("-ss",String.format(Locale.ROOT,"%.3f",start),"-t",String.format(Locale.ROOT,"%.3f",end-start)));}
        a.addAll(Arrays.asList("-map","0:a:0","-map_metadata","0"));
        if(start!=null)a.addAll(Arrays.asList("-metadata","TRACKLIST="));
        // Keep attached picture when the output is MP3 and source is MP3.
        if(cover&&outputExt.equals("mp3"))a.addAll(Arrays.asList("-map","0:v?","-c:v","copy","-disposition:v:0","attached_pic"));
        else a.add("-vn");
        // 32/48/64 kbps MP3 uses stereo at lower sample rates or mono where supported by the encoder.
        if(outputExt.equals("mp3"))a.addAll(Arrays.asList("-ac","2","-ar",bitrate<=48?"24000":"44100"));
        codec(a,outputExt,bitrate);a.add(output.getAbsolutePath());return a.toArray(new String[0]);
    }
    static String extractedName(String name){
        String stem=name==null?"Video":name;int dot=stem.lastIndexOf('.');
        if(dot>0)stem=stem.substring(0,dot);
        StringBuilder safe=new StringBuilder();for(int i=0;i<stem.length();i++){char ch=stem.charAt(i);safe.append(ch=='/'||ch==92||Character.isISOControl(ch)?'_':ch);}
        stem=safe.toString().trim();if(stem.isEmpty())stem="Video";
        if(stem.length()>120){int end=120;if(Character.isHighSurrogate(stem.charAt(end-1)))end--;stem=stem.substring(0,end);}
        return stem+"-audio.mp3";
    }
    /** Preserve compatible audio metadata, but never copy cover/video streams or chapters. */
    static String[] convertM4a(File input,File output,int bitrate){
        if(!Arrays.asList(BITRATES).contains(String.valueOf(bitrate)))throw new IllegalArgumentException("Unsupported MP3 bitrate");
        List<String>a=prefix();a.addAll(Arrays.asList("-xerror","-i",input.getAbsolutePath(),"-map","0:a:0","-vn","-sn","-dn","-map_metadata","0","-map_chapters","-1","-ac","2","-ar",bitrate<=48?"24000":"44100"));
        codec(a,"mp3",bitrate);a.add(output.getAbsolutePath());return a.toArray(new String[0]);
    }
    static String batchName(String name,boolean video){
        String safe=extractedName(name);
        return video?safe:safe.substring(0,safe.length()-"-audio.mp3".length())+".mp3";
    }
    /** Extract only the first local audio stream; never copy video or container chapters. */
    static String[] extractVideo(File input,File output,int bitrate){
        if(!Arrays.asList(BITRATES).contains(String.valueOf(bitrate)))throw new IllegalArgumentException("Unsupported MP3 bitrate");
        List<String>a=prefix();a.addAll(Arrays.asList("-xerror","-i",input.getAbsolutePath(),"-map","0:a:0","-vn","-sn","-dn","-map_metadata","-1","-map_chapters","-1","-ac","2","-ar",bitrate<=48?"24000":"44100"));
        codec(a,"mp3",bitrate);a.add(output.getAbsolutePath());return a.toArray(new String[0]);
    }
    static String[] merge(List<File> files,File out,int bitrate){
        if(files.size()<2)throw new IllegalArgumentException("Select at least two tracks");
        List<String>a=prefix();for(File f:files){a.add("-i");a.add(f.getAbsolutePath());}
        StringBuilder graph=new StringBuilder();
        int rate=bitrate<=48?24000:44100;
        for(int i=0;i<files.size();i++)graph.append("[").append(i).append(":a:0]aresample=").append(rate).append(",aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS[a").append(i).append("];");
        for(int i=0;i<files.size();i++)graph.append("[a").append(i).append("]");
        graph.append("concat=n=").append(files.size()).append(":v=0:a=1[out]");
        a.addAll(Arrays.asList("-filter_complex",graph.toString(),"-map","[out]","-map_metadata","-1","-vn"));codec(a,"mp3",bitrate);a.add(out.getAbsolutePath());return a.toArray(new String[0]);
    }
    static int mergeRate(int bitrate){return bitrate<=48?24000:44100;}
    static String[] normalize(File input,File output,int bitrate){
        List<String>a=prefix();a.addAll(Arrays.asList("-i",input.getAbsolutePath(),"-map","0:a:0","-vn","-map_metadata","-1","-ar",String.valueOf(mergeRate(bitrate)),"-ac","2","-sample_fmt","s16","-c:a","flac","-f","flac",output.getAbsolutePath()));return a.toArray(new String[0]);
    }
    static String[] mergeChaptered(List<File> normalized,File chaptersFile,List<Mp3Chapters.Chapter> chapters,File output,int bitrate){
        List<String>a=prefix();
        for(File f:normalized){a.add("-i");a.add(f.getAbsolutePath());}
        a.addAll(Arrays.asList("-f","ffmetadata","-i",chaptersFile.getAbsolutePath()));
        StringBuilder graph=new StringBuilder();
        for(int i=0;i<normalized.size();i++)graph.append("[").append(i).append(":a:0]asetpts=PTS-STARTPTS[a").append(i).append("];");
        for(int i=0;i<normalized.size();i++)graph.append("[a").append(i).append("]");
        graph.append("concat=n=").append(normalized.size()).append(":v=0:a=1[out]");
        a.addAll(Arrays.asList("-filter_complex",graph.toString(),"-map","[out]","-map_metadata",String.valueOf(normalized.size()),"-map_chapters",String.valueOf(normalized.size()),"-metadata","TRACKLIST="+Mp3Chapters.tracklist(chapters),"-vn"));
        codec(a,"mp3",bitrate);a.add(output.getAbsolutePath());return a.toArray(new String[0]);
    }
    static double seconds(String text)throws NumberFormatException{
        String[] parts=text.trim().split(":",-1);if(parts.length>3||parts.length==0)throw new NumberFormatException("time");double value=0;
        for(int i=0;i<parts.length;i++){double x=Double.parseDouble(parts[i]);if(!Double.isFinite(x)||x<0||(i>0&&x>=60)||(i<parts.length-1&&x!=Math.floor(x)))throw new NumberFormatException("time");value=value*60+x;}
        return value;
    }
}
