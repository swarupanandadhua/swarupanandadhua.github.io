package in.swarupananda.music;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
/** Pure helpers for time parsing, keyframe bounds and packet hashing. */
final class TrimIntegrity {
    static long parseSeconds(String v){
        double n=Double.parseDouble(v.trim());
        if(!Double.isFinite(n)||n<0||n>7*24*3600)throw new IllegalArgumentException("Invalid clip time");
        return Math.round(n*1000000d);
    }
    static long nextBoundary(long requested,long duration,long next,boolean sync){
        if(requested>=duration-1000)return duration;
        return next>=requested&&next<=duration&&sync?next:duration;
    }
    static boolean validRange(long start,long end,long duration){return start>=0&&end>start&&end<=duration;}
    static void hashPacket(MessageDigest d,ByteBuffer data,int size){
        if(size<=0||size>data.capacity())throw new IllegalArgumentException("Invalid packet size");
        d.update(new byte[]{(byte)(size>>>24),(byte)(size>>>16),(byte)(size>>>8),(byte)size});
        ByteBuffer v=data.duplicate();v.position(0);v.limit(size);d.update(v);
    }
}
