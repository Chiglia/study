import{a as De,c as je}from"./chunk-6JFMMDRF.js";import{a as $e,b as Ae}from"./chunk-7IP7VFHY.js";import{f as Ne,g as Re,i as Ve}from"./chunk-MVDHUGRH.js";import{c as te,d as ne,e as z}from"./chunk-R6HNPWHM.js";import{a as Fe}from"./chunk-R5QNLDGO.js";import{a as N,g as Qe,h as qe}from"./chunk-RG25G7M2.js";import"./chunk-4HXBLH4E.js";import{$ as Y,ea as ee,fa as P}from"./chunk-OMLMC3IQ.js";import{f as Be}from"./chunk-SMPC2PRD.js";import"./chunk-ZZXBSGHF.js";import{$ as ue,Aa as F,Ab as Oe,C as O,Ca as f,Da as p,Ea as u,F as ce,Fa as D,Ga as ve,H as a,La as J,N as B,Na as M,O as A,Oa as he,Pa as we,Q as L,Qa as ye,R as H,Ra as Ce,S as C,Ta as v,V as b,Va as ke,W as de,X as pe,Y as _,Z as x,Za as R,_ as me,_a as Me,aa as G,ba as W,bb as Te,ca as c,da as s,db as K,ea as l,fa as m,fb as U,gb as ze,hb as X,ja as ge,k as V,ka as _e,l as j,la as Q,m as $,ma as T,o as h,oa as k,pa as r,q as w,qa as xe,qb as Ie,r as y,ra as be,s as se,sa as Z,sb as Ee,tb as Pe,ua as I,va as E,w as le,ya as fe,z as S,za as q,zb as Se}from"./chunk-KW33XPIE.js";import{a as ie}from"./chunk-7CGTOI24.js";var Le=`
    .p-message {
        display: grid;
        grid-template-rows: 1fr;
        border-radius: dt('message.border.radius');
        outline-width: dt('message.border.width');
        outline-style: solid;
    }

    .p-message-content-wrapper {
        min-height: 0;
    }

    .p-message-content {
        display: flex;
        align-items: center;
        padding: dt('message.content.padding');
        gap: dt('message.content.gap');
    }

    .p-message-icon {
        flex-shrink: 0;
    }

    .p-message-close-button {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        margin-inline-start: auto;
        overflow: hidden;
        position: relative;
        width: dt('message.close.button.width');
        height: dt('message.close.button.height');
        border-radius: dt('message.close.button.border.radius');
        background: transparent;
        transition:
            background dt('message.transition.duration'),
            color dt('message.transition.duration'),
            outline-color dt('message.transition.duration'),
            box-shadow dt('message.transition.duration'),
            opacity 0.3s;
        outline-color: transparent;
        color: inherit;
        padding: 0;
        border: none;
        cursor: pointer;
        user-select: none;
    }

    .p-message-close-icon {
        font-size: dt('message.close.icon.size');
        width: dt('message.close.icon.size');
        height: dt('message.close.icon.size');
    }

    .p-message-close-button:focus-visible {
        outline-width: dt('message.close.button.focus.ring.width');
        outline-style: dt('message.close.button.focus.ring.style');
        outline-offset: dt('message.close.button.focus.ring.offset');
    }

    .p-message-info {
        background: dt('message.info.background');
        outline-color: dt('message.info.border.color');
        color: dt('message.info.color');
        box-shadow: dt('message.info.shadow');
    }

    .p-message-info .p-message-close-button:focus-visible {
        outline-color: dt('message.info.close.button.focus.ring.color');
        box-shadow: dt('message.info.close.button.focus.ring.shadow');
    }

    .p-message-info .p-message-close-button:hover {
        background: dt('message.info.close.button.hover.background');
    }

    .p-message-info.p-message-outlined {
        color: dt('message.info.outlined.color');
        outline-color: dt('message.info.outlined.border.color');
    }

    .p-message-info.p-message-simple {
        color: dt('message.info.simple.color');
    }

    .p-message-success {
        background: dt('message.success.background');
        outline-color: dt('message.success.border.color');
        color: dt('message.success.color');
        box-shadow: dt('message.success.shadow');
    }

    .p-message-success .p-message-close-button:focus-visible {
        outline-color: dt('message.success.close.button.focus.ring.color');
        box-shadow: dt('message.success.close.button.focus.ring.shadow');
    }

    .p-message-success .p-message-close-button:hover {
        background: dt('message.success.close.button.hover.background');
    }

    .p-message-success.p-message-outlined {
        color: dt('message.success.outlined.color');
        outline-color: dt('message.success.outlined.border.color');
    }

    .p-message-success.p-message-simple {
        color: dt('message.success.simple.color');
    }

    .p-message-warn {
        background: dt('message.warn.background');
        outline-color: dt('message.warn.border.color');
        color: dt('message.warn.color');
        box-shadow: dt('message.warn.shadow');
    }

    .p-message-warn .p-message-close-button:focus-visible {
        outline-color: dt('message.warn.close.button.focus.ring.color');
        box-shadow: dt('message.warn.close.button.focus.ring.shadow');
    }

    .p-message-warn .p-message-close-button:hover {
        background: dt('message.warn.close.button.hover.background');
    }

    .p-message-warn.p-message-outlined {
        color: dt('message.warn.outlined.color');
        outline-color: dt('message.warn.outlined.border.color');
    }

    .p-message-warn.p-message-simple {
        color: dt('message.warn.simple.color');
    }

    .p-message-error {
        background: dt('message.error.background');
        outline-color: dt('message.error.border.color');
        color: dt('message.error.color');
        box-shadow: dt('message.error.shadow');
    }

    .p-message-error .p-message-close-button:focus-visible {
        outline-color: dt('message.error.close.button.focus.ring.color');
        box-shadow: dt('message.error.close.button.focus.ring.shadow');
    }

    .p-message-error .p-message-close-button:hover {
        background: dt('message.error.close.button.hover.background');
    }

    .p-message-error.p-message-outlined {
        color: dt('message.error.outlined.color');
        outline-color: dt('message.error.outlined.border.color');
    }

    .p-message-error.p-message-simple {
        color: dt('message.error.simple.color');
    }

    .p-message-secondary {
        background: dt('message.secondary.background');
        outline-color: dt('message.secondary.border.color');
        color: dt('message.secondary.color');
        box-shadow: dt('message.secondary.shadow');
    }

    .p-message-secondary .p-message-close-button:focus-visible {
        outline-color: dt('message.secondary.close.button.focus.ring.color');
        box-shadow: dt('message.secondary.close.button.focus.ring.shadow');
    }

    .p-message-secondary .p-message-close-button:hover {
        background: dt('message.secondary.close.button.hover.background');
    }

    .p-message-secondary.p-message-outlined {
        color: dt('message.secondary.outlined.color');
        outline-color: dt('message.secondary.outlined.border.color');
    }

    .p-message-secondary.p-message-simple {
        color: dt('message.secondary.simple.color');
    }

    .p-message-contrast {
        background: dt('message.contrast.background');
        outline-color: dt('message.contrast.border.color');
        color: dt('message.contrast.color');
        box-shadow: dt('message.contrast.shadow');
    }

    .p-message-contrast .p-message-close-button:focus-visible {
        outline-color: dt('message.contrast.close.button.focus.ring.color');
        box-shadow: dt('message.contrast.close.button.focus.ring.shadow');
    }

    .p-message-contrast .p-message-close-button:hover {
        background: dt('message.contrast.close.button.hover.background');
    }

    .p-message-contrast.p-message-outlined {
        color: dt('message.contrast.outlined.color');
        outline-color: dt('message.contrast.outlined.border.color');
    }

    .p-message-contrast.p-message-simple {
        color: dt('message.contrast.simple.color');
    }

    .p-message-text {
        font-size: dt('message.text.font.size');
        font-weight: dt('message.text.font.weight');
    }

    .p-message-icon {
        font-size: dt('message.icon.size');
        width: dt('message.icon.size');
        height: dt('message.icon.size');
    }

    .p-message-sm .p-message-content {
        padding: dt('message.content.sm.padding');
    }

    .p-message-sm .p-message-text {
        font-size: dt('message.text.sm.font.size');
    }

    .p-message-sm .p-message-icon {
        font-size: dt('message.icon.sm.size');
        width: dt('message.icon.sm.size');
        height: dt('message.icon.sm.size');
    }

    .p-message-sm .p-message-close-icon {
        font-size: dt('message.close.icon.sm.size');
        width: dt('message.close.icon.sm.size');
        height: dt('message.close.icon.sm.size');
    }

    .p-message-lg .p-message-content {
        padding: dt('message.content.lg.padding');
    }

    .p-message-lg .p-message-text {
        font-size: dt('message.text.lg.font.size');
    }

    .p-message-lg .p-message-icon {
        font-size: dt('message.icon.lg.size');
        width: dt('message.icon.lg.size');
        height: dt('message.icon.lg.size');
    }

    .p-message-lg .p-message-close-icon {
        font-size: dt('message.close.icon.lg.size');
        width: dt('message.close.icon.lg.size');
        height: dt('message.close.icon.lg.size');
    }

    .p-message-outlined {
        background: transparent;
        outline-width: dt('message.outlined.border.width');
    }

    .p-message-simple {
        background: transparent;
        outline-color: transparent;
        box-shadow: none;
    }

    .p-message-simple .p-message-content {
        padding: dt('message.simple.content.padding');
    }

    .p-message-outlined .p-message-close-button:hover,
    .p-message-simple .p-message-close-button:hover {
        background: transparent;
    }

    .p-message-enter-active {
        animation: p-animate-message-enter 0.3s ease-out forwards;
        overflow: hidden;
    }

    .p-message-leave-active {
        animation: p-animate-message-leave 0.15s ease-in forwards;
        overflow: hidden;
    }

    @keyframes p-animate-message-enter {
        from {
            opacity: 0;
            grid-template-rows: 0fr;
        }
        to {
            opacity: 1;
            grid-template-rows: 1fr;
        }
    }

    @keyframes p-animate-message-leave {
        from {
            opacity: 1;
            grid-template-rows: 1fr;
        }
        to {
            opacity: 0;
            margin: 0;
            grid-template-rows: 0fr;
        }
    }
`;var ot=["container"],at=["icon"],rt=["closeicon"],st=["*"],lt=t=>({closeCallback:t});function ct(t,i){t&1&&Q(0)}function dt(t,i){if(t&1&&C(0,ct,1,0,"ng-container",4),t&2){let e=r();c("ngTemplateOutlet",e.iconTemplate||e._iconTemplate)}}function pt(t,i){if(t&1&&m(0,"i",1),t&2){let e=r();f(e.cn(e.cx("icon"),e.icon)),c("pBind",e.ptm("icon")),b("data-p",e.dataP)}}function mt(t,i){t&1&&Q(0)}function ut(t,i){if(t&1&&C(0,mt,1,0,"ng-container",5),t&2){let e=r();c("ngTemplateOutlet",e.containerTemplate||e._containerTemplate)("ngTemplateOutletContext",M(2,lt,e.closeCallback))}}function gt(t,i){if(t&1&&m(0,"span",9),t&2){let e=r(3);c("pBind",e.ptm("text"))("ngClass",e.cx("text"))("innerHTML",e.text,ce),b("data-p",e.dataP)}}function _t(t,i){if(t&1&&(s(0,"div"),C(1,gt,1,4,"span",8),l()),t&2){let e=r(2);a(),c("ngIf",!e.escape)}}function xt(t,i){if(t&1&&(s(0,"span",7),p(1),l()),t&2){let e=r(3);c("pBind",e.ptm("text"))("ngClass",e.cx("text")),b("data-p",e.dataP),a(),u(e.text)}}function bt(t,i){if(t&1&&C(0,xt,2,4,"span",10),t&2){let e=r(2);c("ngIf",e.escape&&e.text)}}function ft(t,i){if(t&1&&(C(0,_t,2,1,"div",6)(1,bt,1,1,"ng-template",null,0,Ce),s(3,"span",7),be(4),l()),t&2){let e=fe(2),o=r();c("ngIf",!o.escape)("ngIfElse",e),a(3),c("pBind",o.ptm("text"))("ngClass",o.cx("text")),b("data-p",o.dataP)}}function vt(t,i){if(t&1&&m(0,"i",7),t&2){let e=r(2);f(e.cn(e.cx("closeIcon"),e.closeIcon)),c("pBind",e.ptm("closeIcon"))("ngClass",e.closeIcon),b("data-p",e.dataP)}}function ht(t,i){t&1&&Q(0)}function wt(t,i){if(t&1&&C(0,ht,1,0,"ng-container",4),t&2){let e=r(2);c("ngTemplateOutlet",e.closeIconTemplate||e._closeIconTemplate)}}function yt(t,i){if(t&1&&(se(),m(0,"svg",14)),t&2){let e=r(2);f(e.cx("closeIcon")),c("pBind",e.ptm("closeIcon")),b("data-p",e.dataP)}}function Ct(t,i){if(t&1){let e=T();s(0,"button",11),k("click",function(n){w(e);let d=r();return y(d.close(n))}),_(1,vt,1,5,"i",12),_(2,wt,1,1,"ng-container"),_(3,yt,1,4,":svg:svg",13),l()}if(t&2){let e=r();f(e.cx("closeButton")),c("pBind",e.ptm("closeButton")),b("aria-label",e.closeAriaLabel)("data-p",e.dataP),a(),x(e.closeIcon?1:-1),a(),x(e.closeIconTemplate||e._closeIconTemplate?2:-1),a(),x(!e.closeIconTemplate&&!e._closeIconTemplate&&!e.closeIcon?3:-1)}}var kt={root:({instance:t})=>["p-message p-component p-message-"+t.severity,t.variant&&"p-message-"+t.variant,{"p-message-sm":t.size==="small","p-message-lg":t.size==="large"}],contentWrapper:"p-message-content-wrapper",content:"p-message-content",icon:"p-message-icon",text:"p-message-text",closeButton:"p-message-close-button",closeIcon:"p-message-close-icon"},He=(()=>{class t extends Y{name="message";style=Le;classes=kt;static \u0275fac=(()=>{let e;return function(n){return(e||(e=O(t)))(n||t)}})();static \u0275prov=V({token:t,factory:t.\u0275fac})}return t})();var Ge=new $("MESSAGE_INSTANCE"),oe=(()=>{class t extends ne{componentName="Message";_componentStyle=h(He);bindDirectiveInstance=h(z,{self:!0});$pcMessage=h(Ge,{optional:!0,skipSelf:!0})??void 0;onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms(["host","root"]))}severity="info";text;escape=!0;style;styleClass;closable=!1;icon;closeIcon;life;showTransitionOptions="300ms ease-out";hideTransitionOptions="200ms cubic-bezier(0.86, 0, 0.07, 1)";size;variant;motionOptions=ke(void 0);computedMotionOptions=v(()=>ie(ie({},this.ptm("motion")),this.motionOptions()));onClose=new le;get closeAriaLabel(){return this.config.translation.aria?this.config.translation.aria.close:void 0}visible=S(!0);containerTemplate;iconTemplate;closeIconTemplate;templates;_containerTemplate;_iconTemplate;_closeIconTemplate;closeCallback=e=>{this.close(e)};onInit(){this.life&&setTimeout(()=>{this.visible.set(!1)},this.life)}onAfterContentInit(){this.templates?.forEach(e=>{switch(e.getType()){case"container":this._containerTemplate=e.template;break;case"icon":this._iconTemplate=e.template;break;case"closeicon":this._closeIconTemplate=e.template;break}})}close(e){this.visible.set(!1),this.onClose.emit({originalEvent:e})}get dataP(){return this.cn({outlined:this.variant==="outlined",simple:this.variant==="simple",[this.severity]:this.severity,[this.size]:this.size})}static \u0275fac=(()=>{let e;return function(n){return(e||(e=O(t)))(n||t)}})();static \u0275cmp=B({type:t,selectors:[["p-message"]],contentQueries:function(o,n,d){if(o&1&&Z(d,ot,4)(d,at,4)(d,rt,4)(d,ee,4),o&2){let g;I(g=E())&&(n.containerTemplate=g.first),I(g=E())&&(n.iconTemplate=g.first),I(g=E())&&(n.closeIconTemplate=g.first),I(g=E())&&(n.templates=g)}},hostAttrs:["role","alert","aria-live","polite"],hostVars:5,hostBindings:function(o,n){o&1&&(de(function(){return"p-message-enter-active"}),pe(function(){return"p-message-leave-active"})),o&2&&(b("data-p",n.dataP),f(n.cn(n.cx("root"),n.styleClass)),F("p-message-leave-active",!n.visible()))},inputs:{severity:"severity",text:"text",escape:[2,"escape","escape",R],style:"style",styleClass:"styleClass",closable:[2,"closable","closable",R],icon:"icon",closeIcon:"closeIcon",life:"life",showTransitionOptions:"showTransitionOptions",hideTransitionOptions:"hideTransitionOptions",size:"size",variant:"variant",motionOptions:[1,"motionOptions"]},outputs:{onClose:"onClose"},features:[J([He,{provide:Ge,useExisting:t},{provide:te,useExisting:t}]),L([z]),H],ngContentSelectors:st,decls:7,vars:12,consts:[["escapeOut",""],[3,"pBind"],[3,"pBind","class"],["pRipple","","type","button",3,"pBind","class"],[4,"ngTemplateOutlet"],[4,"ngTemplateOutlet","ngTemplateOutletContext"],[4,"ngIf","ngIfElse"],[3,"pBind","ngClass"],[3,"pBind","ngClass","innerHTML",4,"ngIf"],[3,"pBind","ngClass","innerHTML"],[3,"pBind","ngClass",4,"ngIf"],["pRipple","","type","button",3,"click","pBind"],[3,"pBind","class","ngClass"],["data-p-icon","times",3,"pBind","class"],["data-p-icon","times",3,"pBind"]],template:function(o,n){o&1&&(xe(),s(0,"div",1)(1,"div",1),_(2,dt,1,1,"ng-container"),_(3,pt,1,4,"i",2),_(4,ut,1,4,"ng-container")(5,ft,5,5),_(6,Ct,4,8,"button",3),l()()),o&2&&(f(n.cx("contentWrapper")),c("pBind",n.ptm("contentWrapper")),b("data-p",n.dataP),a(),f(n.cx("content")),c("pBind",n.ptm("content")),b("data-p",n.dataP),a(),x(n.iconTemplate||n._iconTemplate?2:-1),a(),x(n.icon?3:-1),a(),x(n.containerTemplate||n._containerTemplate?4:5),a(2),x(n.closable?6:-1))},dependencies:[X,Te,K,U,De,Ne,P,z,je],encapsulation:2,changeDetection:0})}return t})(),Ze=(()=>{class t{static \u0275fac=function(o){return new(o||t)};static \u0275mod=A({type:t});static \u0275inj=j({imports:[oe,P,P]})}return t})();var Je=`
    .p-progressbar {
        display: block;
        position: relative;
        overflow: hidden;
        height: dt('progressbar.height');
        background: dt('progressbar.background');
        border-radius: dt('progressbar.border.radius');
    }

    .p-progressbar-value {
        margin: 0;
        background: dt('progressbar.value.background');
    }

    .p-progressbar-label {
        color: dt('progressbar.label.color');
        font-size: dt('progressbar.label.font.size');
        font-weight: dt('progressbar.label.font.weight');
    }

    .p-progressbar-determinate .p-progressbar-value {
        height: 100%;
        width: 0%;
        position: absolute;
        display: none;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transition: width 1s ease-in-out;
    }

    .p-progressbar-determinate .p-progressbar-label {
        display: inline-flex;
    }

    .p-progressbar-indeterminate .p-progressbar-value::before {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
    }

    .p-progressbar-indeterminate .p-progressbar-value::after {
        content: '';
        position: absolute;
        background: inherit;
        inset-block-start: 0;
        inset-inline-start: 0;
        inset-block-end: 0;
        will-change: inset-inline-start, inset-inline-end;
        animation: p-progressbar-indeterminate-anim-short 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) infinite;
        animation-delay: 1.15s;
    }

    @keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim {
        0% {
            inset-inline-start: -35%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
        100% {
            inset-inline-start: 100%;
            inset-inline-end: -90%;
        }
    }

    @keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
    @-webkit-keyframes p-progressbar-indeterminate-anim-short {
        0% {
            inset-inline-start: -200%;
            inset-inline-end: 100%;
        }
        60% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
        100% {
            inset-inline-start: 107%;
            inset-inline-end: -8%;
        }
    }
`;var Tt=["content"],zt=t=>({$implicit:t});function It(t,i){if(t&1&&(s(0,"div"),p(1),l()),t&2){let e=r(2);q("display",e.value!=null&&e.value!==0?"flex":"none"),a(),ve("",e.value,"",e.unit)}}function Et(t,i){t&1&&Q(0)}function Pt(t,i){if(t&1&&(s(0,"div",2)(1,"div",2),C(2,It,2,4,"div",3)(3,Et,1,0,"ng-container",4),l()()),t&2){let e=r();f(e.cn(e.cx("value"),e.valueStyleClass)),q("width",e.value+"%")("display","flex")("background",e.color),c("pBind",e.ptm("value")),b("data-p",e.dataP),a(),f(e.cx("label")),c("pBind",e.ptm("label")),b("data-p",e.dataP),a(),c("ngIf",e.showValue&&!e.contentTemplate&&!e._contentTemplate),a(),c("ngTemplateOutlet",e.contentTemplate||e._contentTemplate)("ngTemplateOutletContext",M(17,zt,e.value))}}function St(t,i){if(t&1&&m(0,"div",2),t&2){let e=r();f(e.cn(e.cx("value"),e.valueStyleClass)),q("background",e.color),c("pBind",e.ptm("value")),b("data-p",e.dataP)}}var Ot={root:({instance:t})=>["p-progressbar p-component",{"p-progressbar-determinate":t.mode=="determinate","p-progressbar-indeterminate":t.mode=="indeterminate"}],value:"p-progressbar-value",label:"p-progressbar-label"},Ke=(()=>{class t extends Y{name="progressbar";style=Je;classes=Ot;static \u0275fac=(()=>{let e;return function(n){return(e||(e=O(t)))(n||t)}})();static \u0275prov=V({token:t,factory:t.\u0275fac})}return t})();var Ue=new $("PROGRESSBAR_INSTANCE"),ae=(()=>{class t extends ne{componentName="ProgressBar";$pcProgressBar=h(Ue,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=h(z,{self:!0});value;showValue=!0;styleClass;valueStyleClass;unit="%";mode="determinate";color;contentTemplate;onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms(["host","root"]))}_componentStyle=h(Ke);templates;_contentTemplate;onAfterContentInit(){this.templates?.forEach(e=>{e.getType()==="content"?this._contentTemplate=e.template:this._contentTemplate=e.template})}get dataP(){return this.cn({determinate:this.mode==="determinate",indeterminate:this.mode==="indeterminate"})}static \u0275fac=(()=>{let e;return function(n){return(e||(e=O(t)))(n||t)}})();static \u0275cmp=B({type:t,selectors:[["p-progressBar"],["p-progressbar"],["p-progress-bar"]],contentQueries:function(o,n,d){if(o&1&&Z(d,Tt,4)(d,ee,4),o&2){let g;I(g=E())&&(n.contentTemplate=g.first),I(g=E())&&(n.templates=g)}},hostAttrs:["role","progressbar"],hostVars:7,hostBindings:function(o,n){o&2&&(b("aria-valuemin",0)("aria-valuenow",n.value)("aria-valuemax",100)("aria-level",n.value+n.unit)("data-p",n.dataP),f(n.cn(n.cx("root"),n.styleClass)))},inputs:{value:[2,"value","value",Me],showValue:[2,"showValue","showValue",R],styleClass:"styleClass",valueStyleClass:"valueStyleClass",unit:"unit",mode:"mode",color:"color"},features:[J([Ke,{provide:Ue,useExisting:t},{provide:te,useExisting:t}]),L([z]),H],decls:2,vars:2,consts:[[3,"class","pBind","width","display","background",4,"ngIf"],[3,"class","pBind","background",4,"ngIf"],[3,"pBind"],[3,"display",4,"ngIf"],[4,"ngTemplateOutlet","ngTemplateOutletContext"]],template:function(o,n){o&1&&C(0,Pt,4,19,"div",0)(1,St,1,6,"div",1),o&2&&(c("ngIf",n.mode==="determinate"),a(),c("ngIf",n.mode==="indeterminate"))},dependencies:[X,K,U,P,z],encapsulation:2,changeDetection:0})}return t})(),Xe=(()=>{class t{static \u0275fac=function(o){return new(o||t)};static \u0275mod=A({type:t});static \u0275inj=j({imports:[ae,P,P]})}return t})();function Ye(t,i,e){if(!t)return null;let o=i.filter(n=>n.testId===t);return o.find(n=>n.id===e)?.id??(o.length===1?o[0].id:null)}var re=t=>["/test",t],Qt=(t,i)=>({answered:t,total:i}),qt=t=>({answer:t}),et=t=>({count:t}),Ft=t=>({date:t}),Dt=(t,i)=>i.id;function Nt(t,i){if(t&1){let e=T();s(0,"button",9),k("click",function(){w(e);let n=r(2);return y(n.cancelSession())}),l()}if(t&2){let e=r().$implicit,o=r();c("text",!0)("label",e("quiz.cancelTest"))("disabled",o.store.blocked())}}function Rt(t,i){if(t&1){let e=T();s(0,"p",6),p(1),s(2,"button",10),k("click",function(){w(e);let n=r(2);return y(n.store.loadCategories(!0))}),p(3),l()()}if(t&2){let e=r().$implicit;a(),D("",e("reviewStudio.catalogError")," "),a(2),u(e("reviewStudio.retry"))}}function Vt(t,i){if(t&1&&(s(0,"p-message",17)(1,"span")(2,"strong",20),p(3),l(),p(4),l()()),t&2){let e=r(3).$implicit;c("closable",!1),a(3),u(e("quiz.reviewTitle")),a(),D(" ",e("quiz.reviewDescription")," ")}}function jt(t,i){if(t&1&&(s(0,"span",33),p(1),m(2,"i",35),l()),t&2){let e=r(5).$implicit;a(),D(" ",e("quiz.correct")," ")}}function $t(t,i){if(t&1&&(s(0,"span",33),p(1),m(2,"i",36),l()),t&2){let e=r(5).$implicit;a(),D(" ",e("quiz.yourAnswer")," ")}}function At(t,i){t&1&&m(0,"span",34)}function Lt(t,i){if(t&1){let e=T();s(0,"button",30),k("click",function(){let n=w(e).$index,d=r().$implicit,g=r(4);return y(g.store.answer(n,d.id))}),s(1,"span",31),p(2),l(),s(3,"span",32),p(4),l(),_(5,jt,3,1,"span",33)(6,$t,3,1,"span",33)(7,At,1,0,"span",34),l()}if(t&2){let e=i.$implicit,o=i.$index,n=r().$implicit,d=r(4);F("answer-correct",d.selected(n.id)!==null&&o===n.correct)("answer-wrong",d.selected(n.id)===o&&o!==n.correct),c("disabled",d.selected(n.id)!==null||d.store.blocked()),a(2),u("ABCDEF"[o]),a(2),u(e),a(),x(d.selected(n.id)!==null&&o===n.correct?5:d.selected(n.id)===o?6:7)}}function Ht(t,i){if(t&1&&(s(0,"p-message",29)(1,"span")(2,"strong",37),p(3),l(),s(4,"p",38),p(5),l()()()),t&2){let e=r().$implicit,o=r(3).$implicit,n=r();c("severity",n.selected(e.id)===e.correct?"success":"warn")("icon",n.selected(e.id)===e.correct?"pi pi-check-circle":"pi pi-info-circle")("closable",!1),a(3),u(n.selected(e.id)===e.correct?o("quiz.right"):n.wrongFeedback(e.id)),a(2),u(n.selected(e.id)===e.correct?o("quiz.rightFeedback"):o("quiz.correctAnswer",M(5,qt,e.options[e.correct])))}}function Gt(t,i){if(t&1&&(s(0,"p-card",18)(1,"div",21)(2,"h2",22),p(3),l(),s(4,"span",23),m(5,"i",24),l()(),s(6,"p",25),p(7),l(),s(8,"div",26),G(9,Lt,8,8,"button",27,me),l(),s(11,"div",28),_(12,Ht,6,7,"p-message",29),l()()),t&2){let e=i.$implicit,o=r(3).$implicit,n=r();a(3),u(e.text),a(),c("title",n.subjectName(e.category)),b("aria-label",n.subjectName(e.category)),a(),f(n.subjectIcon(n.subjectName(e.category))),a(2),u(n.reviewing()?o("quiz.reviewInstruction"):o("quiz.instruction")),a(),b("aria-label",o("quiz.answerOptions")),a(),W(e.options),a(3),x(n.selected(e.id)!==null?12:-1)}}function Wt(t,i){if(t&1){let e=T();s(0,"div",19)(1,"button",39),k("click",function(){w(e);let n=r(4);return y(n.reviewEarlier())}),l(),s(2,"button",40),k("click",function(){w(e);let n=r(4);return y(n.leaveReview())}),l()()}if(t&2){let e=r(3).$implicit,o=r();a(),c("text",!0)("label",e("quiz.back"))("disabled",!o.canReviewEarlier()),a(),c("label",e("quiz.backToCurrent"))}}function Zt(t,i){if(t&1){let e=T();s(0,"button",44),k("click",function(){w(e);let n=r(5);return y(n.reviewPrevious())}),l()}if(t&2){let e=r(4).$implicit;c("text",!0)("label",e("quiz.back"))}}function Jt(t,i){if(t&1){let e=T();s(0,"div",19),_(1,Zt,1,2,"button",41),s(2,"div",42)(3,"button",43),k("click",function(){w(e);let n=r(4);return y(n.next())}),l()()()}if(t&2){let e=r(3).$implicit,o=r();a(),x(o.reviewableQuestions().length?1:-1),a(2),c("label",o.pageComplete()?e("quiz.seeResult"):e("quiz.next"))("disabled",o.store.blocked())}}function Kt(t,i){if(t&1&&(s(0,"section",11)(1,"div",12)(2,"span",13),m(3,"i",14),p(4),l(),s(5,"strong",15),p(6),l()(),m(7,"p-progressbar",16),_(8,Vt,5,3,"p-message",17),G(9,Gt,13,8,"p-card",18,Dt),_(11,Wt,3,4,"div",19)(12,Jt,4,3,"div",19),l()),t&2){let e=r(),o=r().$implicit,n=r();a(4),D(" ",o("quiz.inProgress")," "),a(2),u(o("quiz.answers",he(7,Qt,n.answered(),e.questions.length))),a(),c("value",n.progress())("showValue",!1),b("aria-label",o("quiz.answeredQuestions")),a(),x(n.reviewing()?8:-1),a(),W(n.displayedQuestions()),a(2),x(n.reviewing()?11:12)}}function Ut(t,i){if(t&1&&_(0,Kt,13,10,"section",11),t&2){let e=r(2);x(e.displayedQuestions().length?0:-1)}}function Xt(t,i){if(t&1&&m(0,"span",69),t&2){let e=i.$implicit;q("left",e*37%100,"%")("--delay",e%8*.18+"s")("--drift",e*53%40-20+"cqw")}}function Yt(t,i){if(t&1&&(s(0,"div",46),m(1,"div",66)(2,"div",67),G(3,Xt,1,6,"span",68,ue),l()),t&2){let e=r(3);a(3),W(e.celebrationParticles)}}function en(t,i){if(t&1&&(s(0,"p-message",59),p(1),l()),t&2){let e=r(2).$implicit;a(),u(e("quiz.reviewLookupError"))}}function tn(t,i){if(t&1){let e=T();s(0,"button",70),k("click",function(){w(e);let n=r(3);return y(n.store.retryIncorrect())}),l()}if(t&2){let e=r(2).$implicit,o=r();c("label",e("quiz.retryIncorrect"))("disabled",o.store.blocked())}}function nn(t,i){if(t&1){let e=T();s(0,"p-card",45),_(1,Yt,5,0,"div",46),s(2,"div",47),m(3,"i",48),l(),s(4,"div",49)(5,"span",50),p(6),s(7,"span",51),p(8,"%"),l()()(),s(9,"div",52)(10,"span",53),m(11,"i",54),p(12),l(),s(13,"span",55),m(14,"i",56),p(15),l()(),s(16,"h2",57),p(17),l(),s(18,"p",58),p(19),l(),_(20,en,2,1,"p-message",59),s(21,"div",60),_(22,tn,1,2,"button",61),s(23,"div",62)(24,"button",63),k("click",function(){w(e);let n=r(2);return y(n.returnToReview())}),l(),m(25,"a",64),l()(),s(26,"p",65),p(27),we(28,"date"),l()()}if(t&2){let e,o=i,n=r().$implicit,d=r();F("result-low",d.resultRange()==="low")("result-medium",d.resultRange()==="medium")("result-high",d.resultRange()==="high"),a(),x(d.resultRange()==="high"?1:-1),a(2),F("pi",!0)("pi-bolt",d.resultRange()==="low")("pi-chart-line",d.resultRange()==="medium")("pi-trophy",d.resultRange()==="high"),a(),f(d.resultRange()==="low"?"text-[#b95454] dark:text-[#e39b9f]":d.resultRange()==="medium"?"text-[#956500] dark:text-[#e6ca7d]":"text-[#347951] dark:text-[#9bd0b4]"),a(2),u(d.score()),a(6),u(n("quiz.correctAnswers",M(34,et,o.correct))),a(3),u(n("quiz.wrongAnswers",M(36,et,o.total-o.correct))),a(2),u(d.completedTitle()),a(2),u(n("quiz.completedDescription")),a(),x(d.reviewLookupError()?20:-1),a(2),x(o.correct<o.total&&(o.incorrectQuestionIds!=null&&o.incorrectQuestionIds.length)?22:-1),a(2),c("outlined",o.correct<o.total&&!!(o.incorrectQuestionIds!=null&&o.incorrectQuestionIds.length))("label",n("quiz.backToReview"))("disabled",d.reviewLoading()),a(),c("outlined",!0)("label",n("quiz.test"))("routerLink",M(38,re,(e=d.store.active())==null?null:e.id)),a(2),u(n("quiz.lastTest",M(40,Ft,ye(28,31,o.date,"dd/MM/yyyy, HH:mm"))))}}function on(t,i){if(t&1&&(s(0,"p-card",8)(1,"div",71),m(2,"i",72),l(),s(3,"span",73),p(4),l(),s(5,"h2",74),p(6),l(),s(7,"p",75),p(8),l(),s(9,"div",76),m(10,"a",77),l()()),t&2){let e,o=r().$implicit,n=r();a(4),u(o("quiz.startEyebrow")),a(2),u(o("quiz.prepareTitle")),a(2),u(o("quiz.prepareDescription")),a(2),c("label",o("quiz.openTest"))("routerLink",M(5,re,(e=n.store.active())==null?null:e.id))}}function an(t,i){if(t&1&&(ge(0),s(1,"div",1)(2,"div",2),m(3,"a",3),_(4,Nt,1,3,"button",4),l(),s(5,"h1",5),p(6),l()(),_(7,Rt,4,2,"p",6),_(8,Ut,1,1)(9,nn,29,42,"p-card",7)(10,on,11,7,"p-card",8),_e()),t&2){let e,o,n,d=i.$implicit,g=r();a(3),c("text",!0)("label",d("quiz.continueLater"))("routerLink",M(7,re,(e=g.store.active())==null?null:e.id)),a(),x(g.store.session()?4:-1),a(2),u((o=g.store.active())==null?null:o.name),a(),x(g.store.categoriesError()?7:-1),a(),x((n=g.store.session())?8:(n=g.result())?9:10,n)}}var tt=class t{store=h(qe);router=h(Ee);route=h(Ie);transloco=h(Se);reviewCatalog=h(Be);wrongFeedbackIndexes=new Map;wrongFeedbackCount=6;resultMessageIndexes=new Map;subjectIcon=Fe;subjectName(i){return Qe(i,this.reviewCatalog.lessons(),this.transloco.translate("categories.Generale"))}visibleQuestions=v(()=>{let i=this.store.session();return i?i.queue.slice(0,N(i)).map(e=>i.questions.find(o=>o.id===e)).filter(e=>e!==void 0):[]});reviewEnd=S(null);reviewableQuestions=v(()=>{let i=this.store.session(),e=new Set(this.visibleQuestions().map(o=>o.id));return i?Object.keys(i.answers).filter(o=>!e.has(o)).map(o=>i.questions.find(n=>n.id===o)).filter(o=>o!==void 0):[]});reviewing=v(()=>this.reviewEnd()!==null);reviewedQuestions=v(()=>{let i=this.store.session(),e=this.reviewEnd();return!i||e===null?[]:this.reviewableQuestions().slice(Math.max(0,e-N(i)),e)});displayedQuestions=v(()=>this.reviewing()?this.reviewedQuestions():this.visibleQuestions());canReviewEarlier=v(()=>{let i=this.store.session();return i!==null&&(this.reviewEnd()??0)>N(i)});pageComplete=v(()=>{let i=this.store.session();return!!i&&i.queue.every(e=>Object.hasOwn(i.answers,e))});reviewPrevious(){let i=this.reviewableQuestions().length;i&&this.reviewEnd.set(i)}reviewEarlier(){let i=this.store.session(),e=this.reviewEnd();i&&e!==null&&this.reviewEnd.set(Math.max(N(i),e-N(i)))}leaveReview(){this.reviewEnd.set(null)}cancelSession(){let i=this.store.active()?.id;i&&this.store.cancelSession()&&this.router.navigate(["/test",i])}next(){this.leaveReview(),this.store.next()}selected(i){let e=this.store.session()?.answers;return e&&Object.hasOwn(e,i)?e[i]:null}answered=v(()=>Object.keys(this.store.session()?.answers??{}).length);progress=v(()=>{let i=this.store.session()?.questions.length??0;return i?Math.round(this.answered()/i*100):0});result=v(()=>this.store.results().at(-1));score=v(()=>{let i=this.result();return i?Math.round(i.correct/i.total*100):0});resultRange=v(()=>{let i=this.score();return i<40?"low":i<80?"medium":"high"});celebrationParticles=Array.from({length:60},(i,e)=>e);reviewLoading=S(!1);reviewLookupError=S(!1);async returnToReview(){if(!this.reviewLoading()){this.reviewLoading.set(!0),this.reviewLookupError.set(!1);try{let i=this.store.active()?.catalogId;if(i&&(await this.reviewCatalog.load(),this.reviewCatalog.error())){this.reviewLookupError.set(!0);return}let e=Ye(i,this.reviewCatalog.lessons(),this.route.snapshot.queryParamMap.get("lesson"));await this.router.navigate(e?["/review","lesson",e]:["/review"])}catch(i){console.error("QuizFlow: ritorno al ripasso non riuscito",i),this.reviewLookupError.set(!0)}finally{this.reviewLoading.set(!1)}}}wrongFeedback(i){let e=this.wrongFeedbackIndexes.get(i);return e===void 0&&(e=Math.floor(Math.random()*this.wrongFeedbackCount),this.wrongFeedbackIndexes.set(i,e)),this.transloco.translate(`quiz.wrongMessage${e}`)}completedTitle(){let i=this.score(),e=i<40?"0":i<60?"40":i<80?"60":i<95?"80":"95",o=this.resultMessageIndexes.get(e);return o===void 0&&(o=Math.floor(Math.random()*3),this.resultMessageIndexes.set(e,o)),this.transloco.translate(`quiz.completedTitle${e}_${o}`)}static \u0275fac=function(e){return new(e||t)};static \u0275cmp=B({type:t,selectors:[["app-quiz"]],decls:1,vars:0,consts:[[4,"transloco"],[1,"mb-[35px]"],[1,"flex","items-center","justify-between","gap-5","max-md:gap-2"],["pButton","","icon","pi pi-arrow-left","severity","secondary",3,"text","label","routerLink"],["pButton","","icon","pi pi-times","severity","danger",1,"text-[11px]",3,"text","label","disabled"],[1,"my-3","text-[clamp(24px,2.4vw,33px)]","tracking-[-1px]","max-md:text-[26px]"],["role","alert",1,"mb-4","text-sm","text-red-700"],[1,"result-card","mx-auto","my-[35px]","block","max-w-[600px]","text-center",3,"result-low","result-medium","result-high"],[1,"result-card","mx-auto","my-[35px]","block","max-w-[720px]","text-center"],["pButton","","icon","pi pi-times","severity","danger",1,"text-[11px]",3,"click","text","label","disabled"],["type","button",1,"underline",3,"click"],[1,"mx-auto","max-w-[800px]"],[1,"mb-3","flex","items-center","justify-between","text-[11px]"],[1,"text-[9px]","font-[650]","tracking-[1px]","text-[#947bb6]"],[1,"pi","pi-bolt","mr-[5px]"],[1,"font-medium","text-[var(--muted)]"],[1,"mb-[25px]","block",3,"value","showValue"],["severity","info","icon","pi pi-eye","role","status",1,"mb-[18px]","block",3,"closable"],[1,"test-card","block"],[1,"mt-[27px]","flex","items-center","justify-between","gap-[15px]","border-t","border-[var(--border)]","pt-[23px]","max-md:gap-2.5"],[1,"block","text-xs"],[1,"mb-2","flex","items-start","gap-4"],[1,"m-0","min-w-0","flex-1","break-words","text-[25px]","leading-normal","tracking-[-0.5px]","max-md:text-[21px]"],["role","img",1,"grid","size-10","shrink-0","place-items-center","rounded-full","border","border-[var(--review-active-color)]","bg-[var(--review-active-background)]","text-lg","text-[var(--review-active-color)]",3,"title"],["aria-hidden","true"],[1,"mb-[26px]","mt-0","text-xs","text-[var(--muted)]"],["role","group",1,"grid","gap-3"],[1,"answer-option","flex","w-full","items-center","gap-[13px]","rounded-[9px]","border","border-[var(--border)]","bg-white","p-[15px]","text-left","text-[var(--ink)]","max-md:gap-[9px]","max-md:p-3",3,"answer-correct","answer-wrong","disabled"],["aria-live","polite"],[1,"mt-[21px]","block",3,"severity","icon","closable"],[1,"answer-option","flex","w-full","items-center","gap-[13px]","rounded-[9px]","border","border-[var(--border)]","bg-white","p-[15px]","text-left","text-[var(--ink)]","max-md:gap-[9px]","max-md:p-3",3,"click","disabled"],[1,"answer-letter","grid","h-[30px]","w-[30px]","shrink-0","place-items-center","rounded-md","bg-[#f6f3fa]","text-xs","text-[#a292b7]"],[1,"flex-1","break-words","text-[13px]"],[1,"answer-status","flex","items-center","gap-2","text-[10px]"],[1,"h-4","w-4","shrink-0","rounded-full","border","border-[#ded7e8]"],[1,"pi","pi-check-circle","text-base"],[1,"pi","pi-times-circle","text-base"],[1,"text-xs"],[1,"mb-0","mt-[7px]","break-words","text-[11px]","leading-[1.6]"],["pButton","","icon","pi pi-arrow-left",1,"max-md:flex-1",3,"click","text","label","disabled"],["pButton","","icon","pi pi-arrow-right","iconPos","right",1,"max-md:flex-1",3,"click","label"],["pButton","","icon","pi pi-arrow-left",1,"max-md:flex-1",3,"text","label"],[1,"ml-auto","flex","items-center","justify-end","max-md:flex-1"],["pButton","","icon","pi pi-arrow-right","iconPos","right",1,"max-md:w-full",3,"click","label","disabled"],["pButton","","icon","pi pi-arrow-left",1,"max-md:flex-1",3,"click","text","label"],[1,"result-card","mx-auto","my-[35px]","block","max-w-[600px]","text-center"],["aria-hidden","true",1,"result-spectacle","spectacle-high"],[1,"mx-auto","mb-4","grid","h-[68px]","w-[68px]","place-items-center","rounded-full","border-8","border-[#faf7fe]","bg-[#ede5fa]","text-[#a082c8]"],[1,"text-[24px]"],[1,"text-[clamp(64px,10vw,84px)]","font-bold","leading-none","tracking-[-4px]"],[1,"relative","inline-block"],[1,"absolute","left-full","top-1/2","ml-2","-translate-y-1/2","text-[28px]","tracking-[-1px]"],[1,"mt-3","flex","gap-6","text-[13px]","font-medium"],[1,"flex-1","text-right","text-[#6aab88]"],[1,"pi","pi-check-circle","mr-1.5"],[1,"flex-1","text-left","text-[#c08787]"],[1,"pi","pi-times-circle","mr-1.5"],[1,"mx-auto","mb-2","mt-7","max-w-[30ch]","text-[24px]","font-semibold","leading-tight","tracking-[-0.4px]","max-md:text-[21px]"],[1,"mx-auto","max-w-[45ch]","text-sm","leading-relaxed","text-[var(--muted)]"],["severity","warn","icon","pi pi-exclamation-triangle","role","alert",1,"mx-auto","mt-5","block","max-w-[460px]"],[1,"mx-auto","mt-7","flex","w-full","max-w-[380px]","flex-col","gap-2.5"],["pButton","","icon","pi pi-refresh",1,"w-full","!justify-center","!rounded-xl","!py-3",3,"label","disabled"],[1,"flex","w-full","gap-2.5"],["pButton","","icon","pi pi-book",1,"min-w-0","flex-1","!justify-center","!rounded-xl","!px-2","!py-3",3,"click","outlined","label","disabled"],["pButton","","severity","secondary","icon","pi pi-list",1,"min-w-0","flex-1","!justify-center","!rounded-xl","!px-2","!py-3",3,"outlined","label","routerLink"],[1,"mt-3","text-[11px]","text-[var(--muted)]"],[1,"spectacle-burst"],[1,"spectacle-ring"],[1,"spectacle-confetti",3,"left","--delay","--drift"],[1,"spectacle-confetti"],["pButton","","icon","pi pi-refresh",1,"w-full","!justify-center","!rounded-xl","!py-3",3,"click","label","disabled"],[1,"mx-auto","mb-[25px]","grid","h-[75px]","w-[75px]","place-items-center","rounded-full","border-[9px]","border-[#faf7fe]","bg-[#ede5fa]","text-[#a082c8]"],[1,"pi","pi-folder","text-[26px]"],[1,"eyebrow"],[1,"my-[15px]","text-[26px]","tracking-[-0.6px]","max-md:text-[23px]"],[1,"muted"],[1,"my-[25px]","flex","justify-center","gap-3","max-md:flex-col"],["pButton","",3,"label","routerLink"]],template:function(e,o){e&1&&C(0,an,11,9,"ng-container",0)},dependencies:[Pe,Oe,Ve,Re,Ae,$e,Ze,oe,Xe,ae,ze],styles:[".test-card[_ngcontent-%COMP%]  .p-card{border:1px solid var(--border);border-radius:15px}.test-card[_ngcontent-%COMP%]  .p-card-body{padding:33px}.test-card[_ngcontent-%COMP%] + .test-card[_ngcontent-%COMP%]{margin-top:18px}.answer-option[_ngcontent-%COMP%]{transition:background .15s,border-color .15s}.answer-option[_ngcontent-%COMP%]:hover:not(:disabled){background:#f9f6ff;border-color:#b7a0dd}.answer-option[_ngcontent-%COMP%]:disabled{opacity:1;cursor:default}.answer-correct[_ngcontent-%COMP%]{border-color:#98cbb0;color:#3a8b61;background:#f0f8f3}.answer-correct[_ngcontent-%COMP%]   .answer-letter[_ngcontent-%COMP%]{background:#e0f0e5;color:#579875}.answer-wrong[_ngcontent-%COMP%]{border-color:#e1a3a3;color:#b95454;background:#fff4f3}.answer-wrong[_ngcontent-%COMP%]   .answer-letter[_ngcontent-%COMP%]{background:#f9e1df;color:#b96565}.result-card[_ngcontent-%COMP%]  .p-card{border:1px solid var(--border);border-radius:16px}.result-card[_ngcontent-%COMP%]  .p-card-body{padding:45px 30px 25px}@media(max-width:760px){.test-card[_ngcontent-%COMP%]  .p-card-body{padding:23px 18px}.answer-status[_ngcontent-%COMP%]{font-size:0;gap:0}.result-card[_ngcontent-%COMP%]  .p-card-body{padding:30px 20px}}",".result-card[_ngcontent-%COMP%]:is(.result-low,.result-medium,.result-high)  .p-card-body{position:relative;isolation:isolate;overflow:hidden;border-radius:inherit}.result-spectacle[_ngcontent-%COMP%]{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;container-type:size;animation:_ngcontent-%COMP%_spectacle-exit 8s ease-out forwards}.spectacle-burst[_ngcontent-%COMP%], .spectacle-ring[_ngcontent-%COMP%]{position:absolute;pointer-events:none}.spectacle-high[_ngcontent-%COMP%]{background:radial-gradient(ellipse at 50% 40%,rgb(184 129 243 / 30%),transparent 70%)}.spectacle-high[_ngcontent-%COMP%]   .spectacle-burst[_ngcontent-%COMP%]{inset:-60%;background:repeating-conic-gradient(from 0deg,rgb(255 208 75 / 36%) 0deg 5deg,transparent 6deg 18deg,rgb(201 135 255 / 28%) 19deg 23deg,transparent 24deg 36deg);animation:_ngcontent-%COMP%_celebration-rays 7s ease-out forwards}.spectacle-high[_ngcontent-%COMP%]   .spectacle-ring[_ngcontent-%COMP%]{width:140cqw;height:140cqw;left:50%;top:45%;border:clamp(16px,4cqw,40px) solid rgb(255 215 107 / 85%);border-radius:50%;box-shadow:0 0 0 30px #dda2ff66,0 0 100px #ffcd63;transform:translate(-50%,-50%) scale(.05);animation:_ngcontent-%COMP%_celebration-ring 2.5s cubic-bezier(.16,1,.3,1) forwards}.spectacle-confetti[_ngcontent-%COMP%]{position:absolute;top:-45px;width:clamp(8px,1.8cqw,20px);height:clamp(16px,3cqw,34px);background:#ffce4d;border-radius:3px;opacity:0;animation:_ngcontent-%COMP%_confetti-fall 5.2s ease-in var(--delay) forwards}.spectacle-confetti[_ngcontent-%COMP%]:nth-of-type(4n){background:#ed629d}.spectacle-confetti[_ngcontent-%COMP%]:nth-of-type(4n+1){background:#a576ef;border-radius:50%}.spectacle-confetti[_ngcontent-%COMP%]:nth-of-type(4n+2){background:#48c8be}.result-card.result-low[_ngcontent-%COMP%]{border-color:#df9c9c;box-shadow:0 18px 55px #cf72653d}.result-card.result-medium[_ngcontent-%COMP%]{border-color:#d4b46f;box-shadow:0 18px 55px #d7a44140}.result-card.result-high[_ngcontent-%COMP%]{border-color:#a98cd2;box-shadow:0 18px 65px #a06ed259}@keyframes _ngcontent-%COMP%_spectacle-exit{0%,65%{opacity:1}to{opacity:0}}@keyframes _ngcontent-%COMP%_celebration-rays{0%{transform:rotate(-30deg) scale(.25);opacity:0}20%{opacity:1}to{transform:rotate(30deg) scale(1.3);opacity:.6}}@keyframes _ngcontent-%COMP%_celebration-ring{to{transform:translate(-50%,-50%) scale(1.7);opacity:0}}@keyframes _ngcontent-%COMP%_confetti-fall{0%{opacity:1;transform:translateZ(0) rotate(0)}85%{opacity:1}to{opacity:0;transform:translate3d(var(--drift),calc(100cqh + 90px),0) rotate(900deg)}}@media(prefers-reduced-motion:reduce){.result-spectacle[_ngcontent-%COMP%]{display:none}}"]})};export{tt as Quiz};
