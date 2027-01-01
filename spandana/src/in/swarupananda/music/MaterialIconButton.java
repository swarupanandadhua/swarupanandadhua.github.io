package in.swarupananda.music;
import android.content.Context;
import android.graphics.*;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.content.res.ColorStateList;
import android.text.TextUtils;
import android.widget.Button;
/** 24dp local vector glyph, at least 48dp Android touch/accessibility target. */
final class MaterialIconButton extends Button {
    private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);private String icon;private boolean caption;private String badge="";private Drawable artwork;private String cachedIcon="";
    MaterialIconButton(Context c,String icon,String label,boolean caption){
        super(c);this.icon=icon;this.caption=caption;setAllCaps(false);setMinWidth(dp(48));setMinimumWidth(dp(48));setMinHeight(dp(48));setMinimumHeight(dp(48));setPadding(0,0,0,0);setStateListAnimator(null);setElevation(0);setTextSize(12);setTextColor(MainActivity.ACCENT);setText(label);setContentDescription(label);setTooltipText(label);setFocusable(true);
    }
    int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    void icon(String name){if(!java.util.Objects.equals(icon,name)){icon=name;invalidate();}}
    void badge(String value){String next=value==null?"":value;if(!badge.equals(next)){badge=next;invalidate();}}
    @Override public void setText(CharSequence label,BufferType type){if(icon!=null&&TextUtils.equals(getText(),label))return;super.setText(label,type);if(icon!=null){setContentDescription(label);setTooltipText(label);invalidate();}}
    @Override public void setBackground(Drawable background){super.setBackground(background instanceof GradientDrawable?new RippleDrawable(ColorStateList.valueOf(0x24285e52),background,null):background);}
    @Override public void setSelected(boolean selected){if(isSelected()!=selected){super.setSelected(selected);invalidate();}}
    @Override protected void onDraw(Canvas c){
        if(icon==null){super.onDraw(c);return;}String name=icon.equals("heart")&&isSelected()?"heart-filled":icon;
        if(!name.equals(cachedIcon)){int id=getResources().getIdentifier("ic_action_"+name.replace('-','_'),"drawable",getContext().getPackageName());artwork=id==0?null:getContext().getDrawable(id).mutate();cachedIcon=name;}
        int color=getCurrentTextColor();if(!isEnabled())color=(color&0x00ffffff)|0x61000000;
        paint.setTextSize(getTextSize());float base=getHeight()-dp(4)-paint.descent();int size=dp(caption?22:24),cx=getWidth()/2,cy=caption?Math.round((base+paint.ascent())/2):getHeight()/2;
        if(artwork!=null){artwork.setTint(color);artwork.setBounds(cx-size/2,cy-size/2,cx+size/2,cy+size/2);artwork.draw(c);}
        if(caption){paint.setStyle(Paint.Style.FILL);paint.setColor(color);paint.setTextAlign(Paint.Align.CENTER);paint.setTextSize(getTextSize());CharSequence label=TextUtils.ellipsize(getText(),new android.text.TextPaint(paint),getWidth()-dp(8),TextUtils.TruncateAt.END);c.drawText(label.toString(),cx,base,paint);}
        if(!badge.isEmpty()){float r=dp(8),x=Math.min(getWidth()-r-1,cx+dp(14)),y=Math.max(r+1,cy-dp(14));paint.setStyle(Paint.Style.FILL);paint.setColor(MainActivity.ACCENT);c.drawCircle(x,y,r,paint);paint.setColor(Color.WHITE);paint.setTextSize(dp(9));paint.setTextAlign(Paint.Align.CENTER);c.drawText(badge,x,y-(paint.ascent()+paint.descent())/2,paint);}
    }
}
