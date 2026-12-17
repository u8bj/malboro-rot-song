import "./fonts";
import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "../presets/theme";
import { TestScene, TEST_DURATION } from "../scenes/TestScene";
import { FullVideo, FULL_DURATION } from "../scenes/FullVideo";
import { NiemalsScene } from "../niemals/NiemalsWorld";
import { Feuer } from "../feuer/Feuer";
import { Wagen5, W5_DURATION_S, W5Cover } from "../viral/wagen5/Wagen5";
import { Still } from "remotion";
import { PP1, PP2, PP3 } from "../viral/shared/ProfilePic";
import { Aufzug, AZ_DURATION_S, AufzugCover } from "../viral/aufzug/Aufzug";
import { Geld, GELD_DURATION_S, GeldCover } from "../viral/geld/Geld";
import { Wach, WACH_DURATION_S, WachCover } from "../viral/wach/Wach";
import { Offline, OFF_DURATION_S, OfflineCover } from "../viral/offline/Offline";
import { Treppe, TR_DURATION_S, TreppeCover } from "../viral/treppe/Treppe";
import { Luege, LG_DURATION_S, LuegeCover } from "../viral/luege/Luege";
import { Luege2, L2_DURATION_S, Luege2Cover } from "../viral/luege2/Luege2";
import { Anruf, AN_DURATION_S, AnrufCover } from "../viral/anruf/Anruf";
import { Promo, PROMO_S } from "../viral/promo/Promo";
import { Alim, ALIM_S } from "../alim/Alim";
import { Sadiq, SADIQ_S } from "../sadiq/Sadiq";
import { Mos, MOS_S } from "../mos/Mos";
import { Haaland, HAALAND_S } from "../haaland/Haaland";
import { CapBlog, CAPBLOG_S } from "../capblog/CapBlog";
import { DsEdit, DS_S } from "../ds/DsEdit";
import { Mv, MV_S } from "../mv/Mv";
import { Tourist, TOURIST_S } from "../tourist/Tourist";
import { Ebno, EBNO_S } from "../ebno/Ebno";
import { Zweit, ZWEIT_S } from "../zweit/Zweit";
import { Tyfn, TYFN_S } from "../tyfn/Tyfn";
import { Seele, SEELE_S } from "../seele/Seele";
import { Hand, HAND_S } from "../hand/Hand";
import { Batal, BATAL_S } from "../viral/batal/Batal";
import { BatalEN, BATAL_EN_S } from "../viral/batal_en/BatalEN";
import { BatalPremium, BATAL_PREMIUM_S } from "../viral/batal2/BatalPremium";
import { AUDIO_S as FEUER_S } from "../feuer/timing";
import { TEST_END_S, END_S } from "../niemals/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TestScene" component={TestScene} durationInFrames={TEST_DURATION} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Composition id="FullVideo" component={FullVideo} durationInFrames={FULL_DURATION} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Composition id="BatalEN" component={BatalEN} durationInFrames={Math.ceil(BATAL_EN_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="BatalPremium" component={BatalPremium} durationInFrames={Math.ceil(BATAL_PREMIUM_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Batal" component={Batal} durationInFrames={Math.ceil(BATAL_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Alim" component={Alim} durationInFrames={Math.ceil(ALIM_S * 60)} fps={60} width={1920} height={1080} />
    <Composition id="Sadiq" component={Sadiq} durationInFrames={Math.ceil(SADIQ_S * 60)} fps={60} width={1920} height={1080} />
    <Composition id="Mos" component={Mos} durationInFrames={Math.ceil(MOS_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Haaland" component={Haaland} durationInFrames={Math.ceil(HAALAND_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="CapBlog" component={CapBlog} durationInFrames={Math.ceil(CAPBLOG_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="DsEdit" component={DsEdit} durationInFrames={Math.ceil(DS_S * 60)} fps={60} width={1920} height={1080} />
    <Composition id="Mv" component={Mv} durationInFrames={Math.ceil(MV_S * 60)} fps={60} width={1920} height={1080} />
    <Composition id="Tourist" component={Tourist} durationInFrames={Math.ceil(TOURIST_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Ebno" component={Ebno} durationInFrames={Math.round(EBNO_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Zweit" component={Zweit} durationInFrames={Math.round(ZWEIT_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Tyfn" component={Tyfn} durationInFrames={Math.round(TYFN_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Seele" component={Seele} durationInFrames={Math.round(SEELE_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Hand" component={Hand} durationInFrames={Math.round(HAND_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Promo" component={Promo} durationInFrames={Math.ceil(PROMO_S * 60)} fps={60} width={1080} height={1920} />
    <Composition id="Anruf" component={Anruf} durationInFrames={Math.ceil(AN_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="AnrufCover" component={AnrufCover} width={1080} height={1920} />
    <Composition id="Luege2" component={Luege2} durationInFrames={Math.ceil(L2_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="Luege2Cover" component={Luege2Cover} width={1080} height={1920} />
    <Composition id="Luege" component={Luege} durationInFrames={Math.ceil(LG_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="LuegeCover" component={LuegeCover} width={1080} height={1920} />
    <Composition id="Treppe" component={Treppe} durationInFrames={Math.ceil(TR_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="TreppeCover" component={TreppeCover} width={1080} height={1920} />
    <Composition id="Offline" component={Offline} durationInFrames={Math.ceil(OFF_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="OfflineCover" component={OfflineCover} width={1080} height={1920} />
    <Still id="WachCover" component={WachCover} width={1080} height={1920} />
    <Composition id="Wach" component={Wach} durationInFrames={Math.ceil(WACH_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="GeldCover" component={GeldCover} width={1080} height={1920} />
    <Composition id="Geld" component={Geld} durationInFrames={Math.ceil(GELD_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Aufzug" component={Aufzug} durationInFrames={Math.ceil(AZ_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Still id="AufzugCover" component={AufzugCover} width={1080} height={1920} />
    <Still id="PP1" component={PP1} width={1080} height={1080} />
    <Still id="PP2" component={PP2} width={1080} height={1080} />
    <Still id="PP3" component={PP3} width={1080} height={1080} />
    <Still id="Wagen5Cover" component={W5Cover} width={1080} height={1920} defaultProps={{ part: 1, hook: "Du hast 3 Sekunden." }} />
    <Composition id="Wagen5" component={Wagen5} durationInFrames={Math.ceil(W5_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Feuer" component={Feuer} durationInFrames={Math.ceil(FEUER_S * 60)} fps={60} width={1920} height={1080} />
    <Composition id="Niemals" component={NiemalsScene} durationInFrames={Math.ceil(END_S * 60)} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Composition id="NiemalsTest" component={NiemalsScene} durationInFrames={Math.round(TEST_END_S * 60)} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
  </>
);
