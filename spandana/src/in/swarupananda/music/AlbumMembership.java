package in.swarupananda.music;

import java.util.*;

/** In-app album references only. Removing an album or a reference never deletes a media file. */
final class AlbumMembership {
    private final LinkedHashMap<String,LinkedHashSet<String>> albums=new LinkedHashMap<>();
    List<String> names(){return new ArrayList<>(albums.keySet());}
    boolean contains(String name){return albums.containsKey(name);}
    boolean unique(String name){for(String n:albums.keySet())if(n.equalsIgnoreCase(name))return false;return true;}
    static boolean valid(String name){return name!=null&&!name.trim().isEmpty()&&name.length()<=80&&name.indexOf('/')<0&&name.indexOf((char)92)<0&&name.chars().noneMatch(Character::isISOControl);}
    boolean create(String name){if(!valid(name))return false;name=name.trim();if(!unique(name))return false;albums.put(name,new LinkedHashSet<>());return true;}
    boolean rename(String old,String name){
        if(!albums.containsKey(old)||!valid(name))return false;name=name.trim();
        if(old.equals(name))return true;for(String n:albums.keySet())if(!n.equals(old)&&n.equalsIgnoreCase(name))return false;
        LinkedHashMap<String,LinkedHashSet<String>> next=new LinkedHashMap<>();for(Map.Entry<String,LinkedHashSet<String>> e:albums.entrySet())next.put(e.getKey().equals(old)?name:e.getKey(),e.getValue());
        albums.clear();albums.putAll(next);return true;
    }
    void deleteAlbum(String name){albums.remove(name);}
    Set<String> members(String name){Set<String>s=albums.get(name);return s==null?Collections.emptySet():new LinkedHashSet<>(s);}
    boolean has(String album,String id){Set<String>s=albums.get(album);return s!=null&&s.contains(id);}
    void add(String name,Collection<String> ids){Set<String>s=albums.get(name);if(s!=null)for(String id:ids)if(id!=null&&!id.isEmpty())s.add(id);}
    void remove(String name,Collection<String> ids){Set<String>s=albums.get(name);if(s!=null)s.removeAll(ids);}
    void removeMedia(String id){for(Set<String>s:albums.values())s.remove(id);}
    void remap(String oldId,String newId){if(oldId.equals(newId))return;for(Set<String>s:albums.values())if(s.remove(oldId))s.add(newId);}
}
