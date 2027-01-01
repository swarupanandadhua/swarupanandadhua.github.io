package in.swarupananda.music;
import java.util.*;
/** Pure rating and survivor-selection rules. */
final class MediaPreferenceState {
    static final int NONE=0, LIKE=1, DISLIKE=-1;
    static int normalize(int value){return value==LIKE||value==DISLIKE?value:NONE;}
    static int toggle(int current,int requested){return requested!=LIKE&&requested!=DISLIKE?NONE:normalize(current)==requested?NONE:requested;}
    static boolean matches(int rating,int filter){return filter==NONE||normalize(rating)==filter;}
    static <T> T successor(List<T> before,T removed,Set<T> unavailable){
        int at=before.indexOf(removed); if(at<0)return null;
        for(int n=at+1;n<before.size();n++)if(!unavailable.contains(before.get(n)))return before.get(n);
        for(int n=at-1;n>=0;n--)if(!unavailable.contains(before.get(n)))return before.get(n);
        return null;
    }
    private MediaPreferenceState(){}
}
