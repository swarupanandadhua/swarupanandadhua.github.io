package in.swarupananda.music;
import java.util.*;

/** Discovery hints only; actual playback/decoding uses Android content sniffing. */
final class MediaTypes {
    static final Set<String> AUDIO=new HashSet<>(Arrays.asList("mp3","mp2","mpa","m4a","aac","flac","wav","wave","ogg","oga","opus","amr","3ga","mka","alac","aif","aiff","wma","ac3","eac3","mid","midi","ape"));
    static final Set<String> VIDEO=new HashSet<>(Arrays.asList("mp4","m4v","mkv","webm","3gp","3g2","mov","avi","ts","mts","m2ts","mpeg","mpg","wmv","flv","vob"));
    static final Set<String> IMAGE=new HashSet<>(Arrays.asList("jpg","jpeg","jpe","png","webp","gif","heic","heif","avif","bmp","tif","tiff","ico"));
    static String extension(String name){if(name==null)return "";int dot=name.lastIndexOf('.');return dot<0?"":name.substring(dot+1).toLowerCase(Locale.ROOT);}
    static boolean audio(String name,String mime){return AUDIO.contains(extension(name))||mime!=null&&mime.toLowerCase(Locale.ROOT).startsWith("audio/");}
    static boolean video(String name,String mime){return VIDEO.contains(extension(name))||mime!=null&&mime.toLowerCase(Locale.ROOT).startsWith("video/");}
    static boolean image(String name,String mime){return IMAGE.contains(extension(name))||mime!=null&&mime.toLowerCase(Locale.ROOT).startsWith("image/");}
}
