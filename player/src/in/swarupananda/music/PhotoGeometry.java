package in.swarupananda.music;
final class PhotoGeometry {
    static int[] crop(int width,int height,float l,float t,float r,float b){
        if(width<1||height<1||!Float.isFinite(l)||!Float.isFinite(t)||!Float.isFinite(r)||!Float.isFinite(b)||l<0||t<0||r>1||b>1||r<=l||b<=t)throw new IllegalArgumentException("Invalid crop rectangle");
        int x=Math.min(width-1,Math.max(0,Math.round(l*width))),y=Math.min(height-1,Math.max(0,Math.round(t*height)));
        return new int[]{x,y,Math.max(1,Math.min(width-x,Math.round(r*width)-x)),Math.max(1,Math.min(height-y,Math.round(b*height)-y))};
    }
    static int[] output(int w,int h,int requested,long limit){
        if(w<1||h<1||requested<0||requested>8192)throw new IllegalArgumentException("Invalid output dimensions");
        int ow=requested==0?w:requested,oh=Math.max(1,Math.round((float)h*ow/w));
        if((long)ow*oh>limit)throw new IllegalArgumentException("Requested output too large for this device.");
        return new int[]{ow,oh};
    }
}
