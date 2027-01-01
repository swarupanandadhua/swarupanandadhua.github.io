package in.swarupananda.music;
final class VisualNames {
    static boolean validStem(String stem){
        if(stem==null||stem.trim().isEmpty()||stem.length()>200||stem.equals(".")||stem.equals("..")||stem.startsWith(".")||stem.endsWith("."))return false;
        for(int i=0;i<stem.length();i++){char c=stem.charAt(i);if(c<32||c==127||"/\\:*?\"<>|".indexOf(c)>=0)return false;}
        return true;
    }
}
