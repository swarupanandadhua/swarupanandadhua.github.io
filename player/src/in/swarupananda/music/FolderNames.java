package in.swarupananda.music;
final class FolderNames {
    static String clean(String path) {
        if(path==null)return "";
        String p=path.trim().replace('\\','/');
        while(p.endsWith("/")&&p.length()>0)p=p.substring(0,p.length()-1);
        return p;
    }
    static String last(String path,String root) {
        String p=clean(path);if(p.isEmpty())return root;
        int slash=p.lastIndexOf('/');return p.substring(slash+1);
    }
    static String key(String volume,String path){return volume+"\n"+clean(path);}
}
