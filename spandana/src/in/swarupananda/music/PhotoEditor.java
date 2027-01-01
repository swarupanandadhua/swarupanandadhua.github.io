package in.swarupananda.music;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;

/** Adjust a normalized crop on a bounded preview; never modify the source. */
final class PhotoEditor {
    final MainActivity a;final Uri source;final String name;
    Bitmap preview;CropView crop;TextView info;EditText width;AlertDialog dialog;int originalW,originalH,turn;boolean flipped;File pending;
    PhotoEditor(MainActivity a,Uri u,String name){this.a=a;source=u;this.name=name;}
    void open(){
        if(a.bulkBusy())return;a.setBusy(true,"Opening photo preview…");
        new Thread(()->{try{
            preview=decode(true);
            if(preview==null)throw new IOException("Unsupported image");
            a.runOnUiThread(()->{a.setBusy(false,"");if(!a.isFinishing()&&!a.isDestroyed())show();else preview.recycle();});
        }catch(Exception|OutOfMemoryError e){a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Photo editor",Collections.singletonList("Cannot open image: "+e.getMessage()));});}},"photo-preview").start();
    }
    long pixelLimit(){return Math.max(1500000L,Math.min(16000000L,Runtime.getRuntime().maxMemory()/24L));}
    Bitmap decode(boolean small)throws Exception{
        if(Build.VERSION.SDK_INT>=28){
            return ImageDecoder.decodeBitmap(ImageDecoder.createSource(a.getContentResolver(),source),(decoder,header,src)->{
                int w=header.getSize().getWidth(),h=header.getSize().getHeight();
                if(small){originalW=w;originalH=h;float scale=Math.min(1f,1400f/Math.max(w,h));decoder.setTargetSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));}
                else if((long)w*h>pixelLimit())throw new IllegalArgumentException("Image too large for full-resolution editing on this device; original kept.");
                decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            });
        }
        BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;
        try(InputStream in=a.getContentResolver().openInputStream(source)){BitmapFactory.decodeStream(in,null,bounds);}
        int orientation=1;
        try(InputStream in=a.getContentResolver().openInputStream(source)){orientation=new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION,1);}catch(Exception ignored){}
        if(bounds.outWidth<=0||bounds.outHeight<=0)throw new IOException("Unsupported image");
        boolean swap=orientation>=5&&orientation<=8;
        if(small){originalW=swap?bounds.outHeight:bounds.outWidth;originalH=swap?bounds.outWidth:bounds.outHeight;}
        else if((long)bounds.outWidth*bounds.outHeight>pixelLimit())throw new IOException("Image too large for full-resolution editing on this device; original kept.");
        BitmapFactory.Options opts=new BitmapFactory.Options();opts.inSampleSize=1;opts.inPreferredConfig=Bitmap.Config.ARGB_8888;
        if(small)while(Math.max(bounds.outWidth,bounds.outHeight)/opts.inSampleSize>1400)opts.inSampleSize*=2;
        Bitmap decoded;try(InputStream in=a.getContentResolver().openInputStream(source)){decoded=BitmapFactory.decodeStream(in,null,opts);}
        if(decoded==null)throw new IOException("Unsupported image");
        Matrix orient=new Matrix();switch(orientation){case 2:orient.setScale(-1,1);break;case 3:orient.setRotate(180);break;case 4:orient.setScale(1,-1);break;case 5:orient.setRotate(90);orient.postScale(-1,1);break;case 6:orient.setRotate(90);break;case 7:orient.setRotate(-90);orient.postScale(-1,1);break;case 8:orient.setRotate(-90);break;}
        return transformed(decoded,orient);
    }
    static Bitmap transformed(Bitmap src,Matrix m){if(m.isIdentity())return src;Bitmap b=Bitmap.createBitmap(src,0,0,src.getWidth(),src.getHeight(),m,true);if(b!=src)src.recycle();return b;}
    Matrix matrix(){Matrix m=new Matrix();m.setRotate(turn*90);if(flipped)m.postScale(-1,1);return m;}
    void show(){
        LinearLayout body=a.column();a.pad(body,14,8,14,6);TextView help=a.text("Drag inside the crop to move it, or drag a corner to resize. Rotate or flip resets the crop. Save creates a new PNG; original stays unchanged.",13,MainActivity.MUTED,false);body.addView(help);
        crop=new CropView();body.addView(crop,new LinearLayout.LayoutParams(-1,a.dp(280)));
        LinearLayout axes=a.row();Button ratio=a.icon("ratio","Crop aspect ratio"),rotate=a.icon("rotate","Rotate 90 degrees"),flip=a.icon("flip","Flip horizontally");for(Button b:new Button[]{ratio,rotate,flip})axes.addView(b,new LinearLayout.LayoutParams(0,a.dp(48),1));body.addView(axes);
        ratio.setOnClickListener(v->new AlertDialog.Builder(a).setTitle("Crop ratio").setItems(new String[]{"Free","Square 1:1","4:3","3:2","16:9"},(d,n)->{crop.ratio=new float[]{0,1,4f/3,1.5f,16f/9}[n];crop.reset();}).show());
        rotate.setOnClickListener(v->{turn=(turn+(flipped?3:1))%4;crop.reset();});
        flip.setOnClickListener(v->{flipped=!flipped;crop.reset();});
        info=a.text("",13,MainActivity.INK,false);body.addView(info);width=new EditText(a);width.setSingleLine();width.setInputType(android.text.InputType.TYPE_CLASS_NUMBER);width.setHint("Optional output width (pixels)");body.addView(width);
        ScrollView scroll=new ScrollView(a);scroll.addView(body);
        dialog=new AlertDialog.Builder(a).setTitle("Edit photo").setView(scroll).setNegativeButton("Cancel",null).setPositiveButton("Save copy",null).create();
        dialog.setOnShowListener(v->dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(w->export()));
        dialog.setOnDismissListener(v->{if(preview!=null){preview.recycle();preview=null;}});
        crop.reset();dialog.show();
    }
    int orientedW(){return turn%2==0?originalW:originalH;}int orientedH(){return turn%2==0?originalH:originalW;}
    void updateInfo(){if(info!=null&&crop!=null){RectF r=crop.rect;info.setText("Crop: "+Math.max(1,Math.round(r.width()*orientedW()))+" × "+Math.max(1,Math.round(r.height()*orientedH()))+" px. PNG retains edited pixels (metadata not copied).");}}
    void export(){
        String w=width.getText().toString().trim();int target=0;
        try{if(!w.isEmpty()){target=Integer.parseInt(w);if(target<1||target>8192)throw new NumberFormatException();}}catch(NumberFormatException e){width.setError("Enter a width from 1 to 8192");return;}
        final int requested=target;final RectF selection=new RectF(crop.rect);dialog.dismiss();a.setBusy(true,"Creating edited photo copy…");
        new Thread(()->{Bitmap all=null,part=null,out=null;File cache=null;try{
            all=transformed(decode(false),matrix());int[] pixels=PhotoGeometry.crop(all.getWidth(),all.getHeight(),selection.left,selection.top,selection.right,selection.bottom);
            int x=pixels[0],y=pixels[1],ww=pixels[2],hh=pixels[3];part=Bitmap.createBitmap(all,x,y,ww,hh);
            int[] dimensions=PhotoGeometry.output(ww,hh,requested,pixelLimit());int ow=dimensions[0],oh=dimensions[1];
            out=(ow==ww&&oh==hh)?part:Bitmap.createScaledBitmap(part,ow,oh,true);
            cache=File.createTempFile("edited-photo-",".png",a.getCacheDir());try(FileOutputStream f=new FileOutputStream(cache)){if(!out.compress(Bitmap.CompressFormat.PNG,100,f))throw new IOException("PNG encoding failed");f.flush();f.getFD().sync();}
            BitmapFactory.Options verify=new BitmapFactory.Options();verify.inJustDecodeBounds=true;BitmapFactory.decodeFile(cache.getAbsolutePath(),verify);if(verify.outWidth!=ow||verify.outHeight!=oh)throw new IOException("Output dimensions did not verify");
            final File result=cache;cache=null;a.runOnUiThread(()->chooseDestination(result,ow,oh));
        }catch(Exception|OutOfMemoryError e){if(cache!=null)cache.delete();a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Photo unchanged",Collections.singletonList("Could not create photo: "+e.getMessage()));});}
        finally{if(out!=null&&out!=part&&out!=all)out.recycle();if(part!=null&&part!=all)part.recycle();if(all!=null)all.recycle();}},"photo-export").start();
    }
    void chooseDestination(File file,int w,int h){
        a.setBusy(false,"");if(a.isFinishing()||a.isDestroyed()){file.delete();return;}pending=file;int dot=name.lastIndexOf('.');String stem=dot>0?name.substring(0,dot):name;
        Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("image/png").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,stem+"-edited-"+System.currentTimeMillis()+".png").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try{a.pendingPhoto=this;a.startActivityForResult(save,MainActivity.VISUAL_SAVE);}catch(Exception e){a.pendingPhoto=null;file.delete();pending=null;a.showReport("Photo not saved",Collections.singletonList("Destination picker unavailable"));}
    }
    void saveResult(int result,Intent data){
        File file=pending;pending=null;if(file==null)return;if(result!=Activity.RESULT_OK||data==null||data.getData()==null){file.delete();return;}Uri target=data.getData();
        if(target.equals(source)){file.delete();a.showReport("Photo unchanged",Collections.singletonList("Choose a different destination; original is never overwritten."));return;}
        a.setBusy(true,"Saving edited copy…");new Thread(()->{String message;try{new TagTransactions(a).write(target,file);message="Edited PNG saved and bytes verified. Original unchanged.";}catch(Exception e){message="Save could not be verified: "+e.getMessage()+". Original unchanged.";}finally{file.delete();}
            final String report=message;a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Photo copy",Collections.singletonList(report));});},"photo-save").start();
    }
    final class CropView extends View{
        final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);RectF rect=new RectF(0,0,1,1),box=new RectF();float ratio=0,lastX,lastY;int handle;
        CropView(){super(a);setContentDescription("Crop preview. Drag crop area or handles. Use ratio presets to reset.");setFocusable(true);}
        void reset(){float iw=orientedW(),ih=orientedH();float w=1,h=1;if(ratio>0){if(iw/ih>ratio)w=ratio*ih/iw;else h=iw/(ratio*ih);}rect.set((1-w)/2,(1-h)/2,(1+w)/2,(1+h)/2);updateInfo();invalidate();}
        protected void onDraw(Canvas c){super.onDraw(c);c.drawColor(Color.rgb(25,29,27));if(preview==null)return;
            Matrix m=matrix();RectF src=new RectF(0,0,preview.getWidth(),preview.getHeight());m.mapRect(src);float scale=Math.min(getWidth()/src.width(),getHeight()/src.height());m.postTranslate(-src.left,-src.top);m.postScale(scale,scale);float bw=src.width()*scale,bh=src.height()*scale,l=(getWidth()-bw)/2,t=(getHeight()-bh)/2;m.postTranslate(l,t);box.set(l,t,l+bw,t+bh);p.setColor(Color.WHITE);p.setFilterBitmap(true);c.drawBitmap(preview,m,p);
            RectF cut=new RectF(box.left+rect.left*bw,box.top+rect.top*bh,box.left+rect.right*bw,box.top+rect.bottom*bh);p.setColor(0x99000000);c.drawRect(box.left,box.top,box.right,cut.top,p);c.drawRect(box.left,cut.bottom,box.right,box.bottom,p);c.drawRect(box.left,cut.top,cut.left,cut.bottom,p);c.drawRect(cut.right,cut.top,box.right,cut.bottom,p);
            p.setColor(Color.WHITE);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(a.dp(2));c.drawRect(cut,p);p.setStyle(Paint.Style.FILL);for(float x:new float[]{cut.left,cut.right})for(float y:new float[]{cut.top,cut.bottom})c.drawCircle(x,y,a.dp(7),p);
        }
        public boolean onTouchEvent(android.view.MotionEvent e){if(box.isEmpty())return false;float x=(e.getX()-box.left)/box.width(),y=(e.getY()-box.top)/box.height();
            if(e.getActionMasked()==MotionEvent.ACTION_DOWN){float tolX=a.dp(25)/box.width(),tolY=a.dp(25)/box.height();handle=0;boolean nearL=Math.abs(x-rect.left)<tolX,nearR=Math.abs(x-rect.right)<tolX,nearT=Math.abs(y-rect.top)<tolY,nearB=Math.abs(y-rect.bottom)<tolY;if((nearL||nearR)&&(nearT||nearB))handle=(Math.abs(x-rect.left)<Math.abs(x-rect.right)?1:2)+(Math.abs(y-rect.top)<Math.abs(y-rect.bottom)?0:2);else if(!rect.contains(x,y))return false;lastX=x;lastY=y;getParent().requestDisallowInterceptTouchEvent(true);return true;}
            if(e.getActionMasked()==MotionEvent.ACTION_MOVE){float dx=x-lastX,dy=y-lastY;lastX=x;lastY=y;if(handle==0){rect.offset(Math.max(-rect.left,Math.min(1-rect.right,dx)),Math.max(-rect.top,Math.min(1-rect.bottom,dy)));}else{
                boolean left=handle==1||handle==3,top=handle<=2;float ax=left?rect.right:rect.left,ay=top?rect.bottom:rect.top;
                float nw=Math.max(.025f,Math.min(left?ax:1-ax,rect.width()+(left?-dx:dx))),nh=Math.max(.025f,Math.min(top?ay:1-ay,rect.height()+(top?-dy:dy)));
                if(ratio>0){float k=ratio*orientedH()/orientedW();if(Math.abs(dx)>Math.abs(dy))nh=nw/k;else nw=nh*k;float s=Math.min(1,Math.min((left?ax:1-ax)/nw,(top?ay:1-ay)/nh));nw*=s;nh*=s;}
                rect.set(left?ax-nw:ax,top?ay-nh:ay,left?ax:ax+nw,top?ay:ay+nh);}
                updateInfo();invalidate();return true;}
            if(e.getActionMasked()==MotionEvent.ACTION_UP||e.getActionMasked()==MotionEvent.ACTION_CANCEL){getParent().requestDisallowInterceptTouchEvent(false);performClick();return true;}return true;}
        @Override public boolean performClick(){super.performClick();return true;}
    }
}
