/* WOTBO — palette from the Windows accent.
   Port of UI/ThemePalette.cs: CreateDark/CreateLight plus ApplyAccentDark/ApplyAccentLight.
   Default mode is a neutral black-and-white palette; the visitor can pick a colour shade,
   and both the site and the embedded WOTBO simulator are recoloured from that single accent. */
(function () {
    "use strict";

    const BASE_DARK = {
        ActionBackColor: [42, 59, 77],
        ActionBorderColor: [62, 86, 110],
        ActionHoverColor: [52, 73, 94],
        ActionPressedColor: [33, 47, 62],
        ActionTextColor: [230, 238, 246],
        ArrowAccentColor: [121, 192, 255],
        ArrowDisabledColor: [219, 228, 236],
        ArrowHoverBackColor: [121, 192, 255],
        ArrowIconColor: [219, 228, 236],
        CheckAccent: [121, 192, 255],
        CheckCheckedBottom: [44, 99, 150],
        CheckCheckedDisabledBorder: [77, 93, 110],
        CheckCheckedDisabledBottom: [52, 63, 75],
        CheckCheckedDisabledTick: [139, 153, 167],
        CheckCheckedDisabledTop: [69, 85, 102],
        CheckCheckedHoverBottom: [50, 114, 169],
        CheckCheckedHoverTop: [90, 162, 221],
        CheckCheckedTop: [76, 147, 207],
        CheckDisabledText: [125, 139, 152],
        CheckTickColor: [255, 255, 255],
        CheckUncheckedBorder: [78, 99, 119],
        CheckUncheckedBottom: [29, 38, 48],
        CheckUncheckedDisabledBorder: [53, 65, 77],
        CheckUncheckedDisabledBottom: [27, 35, 43],
        CheckUncheckedDisabledTop: [36, 46, 56],
        CheckUncheckedHoverBottom: [34, 45, 56],
        CheckUncheckedHoverTop: [53, 71, 88],
        CheckUncheckedTop: [46, 60, 73],
        CloseDisabledIconColor: [95, 108, 120],
        CloseHoverColor: [180, 70, 70],
        CloseIconColor: [205, 215, 225],
        ClosePressedColor: [150, 52, 52],
        ErrorColor: [255, 120, 120],
        ErrorTextColor: [235, 158, 158],
        FieldBorderColor: [48, 59, 70],
        HeaderBorderColor: [17, 22, 28],
        HeaderBottomColor: [35, 44, 55],
        HeaderButtonHoverBack: [255, 255, 255],
        HeaderButtonHoverIcon: [255, 255, 255],
        HeaderTextColor: [255, 255, 255],
        HeaderTopColor: [44, 57, 67],
        HeadingColor: [255, 255, 255],
        InfoColor: [121, 192, 255],
        InputBackColor: [16, 21, 26],
        LinkHoverColor: [255, 255, 255],
        LogBackgroundColor: [16, 20, 25],
        LogCategoryColor: [166, 179, 191],
        LogChipActiveBackColor: [43, 62, 82],
        LogChipAllColor: [215, 223, 231],
        LogChipBackColor: [30, 38, 46],
        LogChipBorderColor: [48, 59, 70],
        LogChipHoverColor: [37, 48, 60],
        LogHeaderLineColor: [43, 54, 65],
        LogHeaderTextColor: [125, 139, 152],
        LogHoverColor: [27, 35, 44],
        LogLatestBackColor: [52, 78, 104],
        LogLatestBorderColor: [91, 127, 160],
        LogLevelDebugColor: [150, 162, 174],
        LogLevelErrorColor: [255, 111, 111],
        LogLevelInfoColor: [121, 192, 255],
        LogLevelTraceColor: [120, 132, 144],
        LogLevelWarnColor: [240, 180, 90],
        LogMessageDebugColor: [170, 180, 190],
        LogMessageErrorColor: [255, 155, 155],
        LogMessageInfoColor: [185, 221, 248],
        LogMessagePlainColor: [200, 205, 210],
        LogMessageTraceColor: [126, 137, 148],
        LogMessageWarnColor: [244, 201, 134],
        LogPlainLevelColor: [165, 174, 183],
        LogSearchBackColor: [16, 21, 26],
        LogSelectedColor: [43, 62, 82],
        LogTimeColor: [112, 126, 140],
        MutedColor: [125, 139, 152],
        NavActiveColor: [255, 255, 255],
        NavHoverColor: [255, 255, 255],
        NavInactiveColor: [215, 223, 231],
        ScrollThumbColor: [68, 84, 100],
        ScrollThumbHoverColor: [94, 116, 137],
        ScrollTrackColor: [24, 30, 37],
        SecondaryBackColor: [35, 44, 55],
        SecondaryBorderColor: [48, 59, 70],
        SecondaryHoverColor: [44, 57, 67],
        SecondaryPressedColor: [30, 38, 46],
        SecondaryTextColor: [230, 238, 246],
        SuccessColor: [123, 200, 147],
        TextColor: [215, 223, 231],
        TipBackColor: [24, 32, 42],
        TipBorderColor: [91, 127, 160],
        TipTextColor: [230, 237, 245],
        ToggleBackColor: [52, 78, 104],
        ToggleBorderColor: [91, 127, 160],
        ToggleHoverColor: [64, 95, 126],
        TogglePressedColor: [44, 67, 89],
        ToggleTextColor: [255, 255, 255],
        TrackActiveColor: [91, 127, 160],
        TrackFocusColor: [121, 192, 255],
        TrackLineColor: [66, 82, 98],
        TrackThumbBorder: [91, 127, 160],
        TrackThumbFill: [230, 238, 246],
        WarnColor: [240, 180, 90],
        WindowBackColor: [24, 30, 36]
    };
    const BASE_LIGHT = {
        ActionBackColor: [0, 103, 192],
        ActionBorderColor: [0, 87, 156],
        ActionHoverColor: [11, 114, 200],
        ActionPressedColor: [0, 86, 159],
        ActionTextColor: [255, 255, 255],
        ArrowAccentColor: [0, 103, 192],
        ArrowDisabledColor: [150, 162, 175],
        ArrowHoverBackColor: [0, 103, 192],
        ArrowIconColor: [77, 93, 109],
        CheckAccent: [0, 103, 192],
        CheckCheckedBottom: [0, 103, 192],
        CheckCheckedDisabledBorder: [140, 168, 196],
        CheckCheckedDisabledBottom: [126, 157, 186],
        CheckCheckedDisabledTick: [237, 243, 249],
        CheckCheckedDisabledTop: [159, 187, 214],
        CheckCheckedHoverBottom: [11, 114, 200],
        CheckCheckedHoverTop: [74, 170, 245],
        CheckCheckedTop: [62, 160, 238],
        CheckDisabledText: [138, 150, 163],
        CheckTickColor: [255, 255, 255],
        CheckUncheckedBorder: [147, 163, 179],
        CheckUncheckedBottom: [238, 241, 244],
        CheckUncheckedDisabledBorder: [190, 200, 210],
        CheckUncheckedDisabledBottom: [232, 236, 240],
        CheckUncheckedDisabledTop: [241, 244, 247],
        CheckUncheckedHoverBottom: [234, 243, 252],
        CheckUncheckedHoverTop: [255, 255, 255],
        CheckUncheckedTop: [255, 255, 255],
        CloseDisabledIconColor: [151, 163, 175],
        CloseHoverColor: [196, 43, 28],
        CloseIconColor: [61, 75, 89],
        ClosePressedColor: [164, 38, 26],
        ErrorColor: [207, 34, 46],
        ErrorTextColor: [180, 35, 24],
        FieldBorderColor: [195, 204, 213],
        HeaderBorderColor: [207, 215, 223],
        HeaderBottomColor: [237, 240, 243],
        HeaderButtonHoverBack: [0, 103, 192],
        HeaderButtonHoverIcon: [0, 103, 192],
        HeaderTextColor: [27, 37, 48],
        HeaderTopColor: [255, 255, 255],
        HeadingColor: [27, 37, 48],
        InfoColor: [0, 103, 192],
        InputBackColor: [255, 255, 255],
        LinkHoverColor: [0, 87, 156],
        LogBackgroundColor: [255, 255, 255],
        LogCategoryColor: [102, 117, 133],
        LogChipActiveBackColor: [214, 232, 248],
        LogChipAllColor: [30, 41, 53],
        LogChipBackColor: [238, 242, 246],
        LogChipBorderColor: [195, 204, 213],
        LogChipHoverColor: [227, 237, 247],
        LogHeaderLineColor: [211, 218, 225],
        LogHeaderTextColor: [102, 117, 133],
        LogHoverColor: [240, 244, 248],
        LogLatestBackColor: [214, 232, 248],
        LogLatestBorderColor: [0, 103, 192],
        LogLevelDebugColor: [102, 117, 133],
        LogLevelErrorColor: [207, 34, 46],
        LogLevelInfoColor: [0, 103, 192],
        LogLevelTraceColor: [138, 152, 168],
        LogLevelWarnColor: [154, 103, 0],
        LogMessageDebugColor: [77, 93, 109],
        LogMessageErrorColor: [180, 35, 24],
        LogMessageInfoColor: [0, 87, 156],
        LogMessagePlainColor: [30, 41, 53],
        LogMessageTraceColor: [102, 117, 133],
        LogMessageWarnColor: [138, 90, 0],
        LogPlainLevelColor: [102, 117, 133],
        LogSearchBackColor: [255, 255, 255],
        LogSelectedColor: [214, 232, 248],
        LogTimeColor: [125, 139, 152],
        MutedColor: [102, 117, 133],
        NavActiveColor: [0, 103, 192],
        NavHoverColor: [0, 103, 192],
        NavInactiveColor: [41, 55, 68],
        ScrollThumbColor: [194, 203, 213],
        ScrollThumbHoverColor: [147, 163, 179],
        ScrollTrackColor: [232, 236, 240],
        SecondaryBackColor: [255, 255, 255],
        SecondaryBorderColor: [195, 204, 213],
        SecondaryHoverColor: [238, 244, 250],
        SecondaryPressedColor: [225, 234, 243],
        SecondaryTextColor: [30, 41, 53],
        SuccessColor: [26, 127, 55],
        TextColor: [30, 41, 53],
        TipBackColor: [255, 255, 255],
        TipBorderColor: [195, 204, 213],
        TipTextColor: [30, 41, 53],
        ToggleBackColor: [207, 230, 249],
        ToggleBorderColor: [0, 103, 192],
        ToggleHoverColor: [191, 220, 245],
        TogglePressedColor: [179, 212, 242],
        ToggleTextColor: [0, 87, 156],
        TrackActiveColor: [0, 103, 192],
        TrackFocusColor: [0, 103, 192],
        TrackLineColor: [195, 204, 213],
        TrackThumbBorder: [147, 163, 179],
        TrackThumbFill: [255, 255, 255],
        WarnColor: [154, 103, 0],
        WindowBackColor: [247, 248, 250]
    };

    const DEFAULT_ACCENT = [0, 103, 192];

    const VAR_MAP = {
        "--ws-window": "WindowBackColor",
        "--ws-htop": "HeaderTopColor",
        "--ws-hbot": "HeaderBottomColor",
        "--ws-hborder": "HeaderBorderColor",
        "--ws-htext": "HeaderTextColor",
        "--ws-heading": "HeadingColor",
        "--ws-text": "TextColor",
        "--ws-muted": "MutedColor",
        "--ws-info": "InfoColor",
        "--ws-linkhover": "LinkHoverColor",
        "--ws-input": "InputBackColor",
        "--ws-fieldborder": "FieldBorderColor",
        "--ws-action": "ActionBackColor",
        "--ws-actionhover": "ActionHoverColor",
        "--ws-actionpressed": "ActionPressedColor",
        "--ws-actionborder": "ActionBorderColor",
        "--ws-actiontext": "ActionTextColor",
        "--ws-secondary": "SecondaryBackColor",
        "--ws-secondaryhover": "SecondaryHoverColor",
        "--ws-secondarypressed": "SecondaryPressedColor",
        "--ws-secondaryborder": "SecondaryBorderColor",
        "--ws-secondarytext": "SecondaryTextColor",
        "--ws-navactive": "NavActiveColor",
        "--ws-navinactive": "NavInactiveColor",
        "--ws-navhover": "NavHoverColor",
        "--ws-closeicon": "CloseIconColor",
        "--ws-closehover": "CloseHoverColor",
        "--ws-closepressed": "ClosePressedColor",
        "--ws-checkutop": "CheckUncheckedTop",
        "--ws-checkubot": "CheckUncheckedBottom",
        "--ws-checkuhtop": "CheckUncheckedHoverTop",
        "--ws-checkuhbot": "CheckUncheckedHoverBottom",
        "--ws-checkuborder": "CheckUncheckedBorder",
        "--ws-checkctop": "CheckCheckedTop",
        "--ws-checkcbot": "CheckCheckedBottom",
        "--ws-checkchtop": "CheckCheckedHoverTop",
        "--ws-checkchbot": "CheckCheckedHoverBottom",
        "--ws-checkaccent": "CheckAccent",
        "--ws-checktick": "CheckTickColor",
        "--ws-arrowicon": "ArrowIconColor",
        "--ws-arrowaccent": "ArrowAccentColor",
        "--ws-arrowhover": "ArrowHoverBackColor",
        "--ws-scrollthumb": "ScrollThumbColor",
        "--ws-scrollthumbhover": "ScrollThumbHoverColor",
        "--ws-trackline": "TrackLineColor",
        "--ws-trackactive": "TrackActiveColor",
        "--ws-thumbfill": "TrackThumbFill",
        "--ws-thumbborder": "TrackThumbBorder",
        "--ws-tipbg": "TipBackColor",
        "--ws-tiptext": "TipTextColor",
        "--ws-tipborder": "TipBorderColor",
        "--ws-logbg": "LogBackgroundColor",
        "--ws-logheader": "LogHeaderTextColor",
        "--ws-logline": "LogHeaderLineColor",
        "--ws-logtime": "LogTimeColor",
        "--ws-logcat": "LogCategoryColor",
        "--ws-logsel": "LogSelectedColor",
        "--ws-loghover": "LogHoverColor",
        "--ws-chipbg": "LogChipBackColor",
        "--ws-chipactive": "LogChipActiveBackColor",
        "--ws-chipborder": "LogChipBorderColor",
        "--ws-chiphover": "LogChipHoverColor",
        "--ws-searchbg": "LogSearchBackColor",
        "--ws-latestbg": "LogLatestBackColor",
        "--ws-latestborder": "LogLatestBorderColor",
        "--ws-chipall": "LogChipAllColor",
        "--ws-lvl_error": "LogLevelErrorColor",
        "--ws-lvl_warn": "LogLevelWarnColor",
        "--ws-lvl_info": "LogLevelInfoColor",
        "--ws-lvl_debug": "LogLevelDebugColor",
        "--ws-lvl_trace": "LogLevelTraceColor",
        "--ws-msg_error": "LogMessageErrorColor",
        "--ws-msg_warn": "LogMessageWarnColor",
        "--ws-msg_info": "LogMessageInfoColor",
        "--ws-msg_debug": "LogMessageDebugColor",
        "--ws-msg_trace": "LogMessageTraceColor",
        "--ws-msg_plain": "LogMessagePlainColor",
        "--ws-toggle": "ToggleBackColor",
        "--ws-toggleborder": "ToggleBorderColor",
        "--ws-toggletext": "ToggleTextColor",
        "--ws-warn": "WarnColor"
    };

    function blend(color, background, amount) {
        const a = Math.max(0, Math.min(1, amount));
        return [
            Math.round(color[0] * a + background[0] * (1 - a)),
            Math.round(color[1] * a + background[1] * (1 - a)),
            Math.round(color[2] * a + background[2] * (1 - a))
        ];
    }
    function withWhite(color, amount) { return blend([255, 255, 255], color, amount); }
    function withBlack(color, amount) { return blend([0, 0, 0], color, amount); }
    function brightness(c) {
        // System.Drawing.Color.GetBrightness(): (max(r,g,b) + min(r,g,b)) / 2 / 255
        return (Math.max(c[0], c[1], c[2]) + Math.min(c[0], c[1], c[2])) / 510;
    }
    function rgb(c) { return "rgb(" + c[0] + ", " + c[1] + ", " + c[2] + ")"; }
    function grayOf(c) {
        const v = Math.round(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);
        return [v, v, v];
    }

    // Port of ThemePalette.ApplyAccentLight
    function applyAccentLight(palette, accent) {
        let raw = accent.slice();
        let bright = brightness(raw);
        if (bright > 0.92) {
            raw = withBlack(raw, 0.15);
            bright = brightness(raw);
        }
        const lightAccent = bright > 0.60;
        const ink = bright > 0.44 ? withBlack(raw, 1.0 - 0.44 / bright) : raw;
        const tint = ink;

        palette.WindowBackColor = blend(tint, palette.WindowBackColor, 0.045);
        palette.HeaderTopColor = blend(tint, palette.HeaderTopColor, 0.03);
        palette.HeaderBottomColor = blend(tint, palette.HeaderBottomColor, 0.07);
        palette.HeaderBorderColor = blend(tint, palette.HeaderBorderColor, 0.10);
        palette.HeaderTextColor = blend(tint, palette.HeaderTextColor, 0.10);
        palette.HeadingColor = blend(tint, palette.HeadingColor, 0.10);
        palette.TextColor = blend(tint, palette.TextColor, 0.10);
        palette.MutedColor = blend(tint, palette.MutedColor, 0.14);
        palette.InputBackColor = blend(tint, palette.InputBackColor, 0.025);
        palette.FieldBorderColor = blend(tint, palette.FieldBorderColor, 0.12);

        palette.SecondaryBackColor = blend(tint, palette.SecondaryBackColor, 0.03);
        palette.SecondaryHoverColor = blend(tint, palette.SecondaryHoverColor, 0.06);
        palette.SecondaryPressedColor = blend(tint, palette.SecondaryPressedColor, 0.09);
        palette.SecondaryBorderColor = blend(tint, palette.SecondaryBorderColor, 0.12);
        palette.SecondaryTextColor = blend(tint, palette.SecondaryTextColor, 0.10);

        palette.NavInactiveColor = blend(tint, palette.NavInactiveColor, 0.12);
        palette.CloseIconColor = blend(tint, palette.CloseIconColor, 0.15);
        palette.CloseDisabledIconColor = blend(tint, palette.CloseDisabledIconColor, 0.12);

        palette.CheckUncheckedTop = blend(tint, palette.CheckUncheckedTop, 0.025);
        palette.CheckUncheckedBottom = blend(tint, palette.CheckUncheckedBottom, 0.06);
        palette.CheckUncheckedBorder = blend(tint, palette.CheckUncheckedBorder, 0.14);
        palette.CheckUncheckedDisabledTop = blend(tint, palette.CheckUncheckedDisabledTop, 0.03);
        palette.CheckUncheckedDisabledBottom = blend(tint, palette.CheckUncheckedDisabledBottom, 0.04);
        palette.CheckUncheckedDisabledBorder = blend(tint, palette.CheckUncheckedDisabledBorder, 0.08);
        palette.CheckDisabledText = blend(tint, palette.CheckDisabledText, 0.12);

        palette.ArrowIconColor = blend(tint, palette.ArrowIconColor, 0.12);
        palette.ArrowDisabledColor = blend(tint, palette.ArrowDisabledColor, 0.10);
        palette.ScrollThumbColor = blend(tint, palette.ScrollThumbColor, 0.12);
        palette.ScrollThumbHoverColor = blend(tint, palette.ScrollThumbHoverColor, 0.14);
        palette.ScrollTrackColor = blend(tint, palette.ScrollTrackColor, 0.06);
        palette.TrackLineColor = blend(tint, palette.TrackLineColor, 0.12);
        palette.TrackThumbFill = blend(tint, palette.TrackThumbFill, 0.03);
        palette.TrackThumbBorder = blend(tint, palette.TrackThumbBorder, 0.14);

        palette.TipBackColor = blend(tint, palette.TipBackColor, 0.03);
        palette.TipTextColor = blend(tint, palette.TipTextColor, 0.10);
        palette.TipBorderColor = blend(tint, palette.TipBorderColor, 0.12);

        palette.LogBackgroundColor = blend(tint, palette.LogBackgroundColor, 0.02);
        palette.LogHeaderLineColor = blend(tint, palette.LogHeaderLineColor, 0.12);
        palette.LogTimeColor = blend(tint, palette.LogTimeColor, 0.12);
        palette.LogCategoryColor = blend(tint, palette.LogCategoryColor, 0.14);
        palette.LogHoverColor = blend(tint, palette.LogHoverColor, 0.06);
        palette.LogChipBackColor = blend(tint, palette.LogChipBackColor, 0.05);
        palette.LogChipBorderColor = blend(tint, palette.LogChipBorderColor, 0.12);
        palette.LogSearchBackColor = blend(tint, palette.LogSearchBackColor, 0.025);
        palette.LogChipAllColor = blend(tint, palette.LogChipAllColor, 0.10);
        palette.LogLevelDebugColor = blend(tint, palette.LogLevelDebugColor, 0.12);
        palette.LogLevelTraceColor = blend(tint, palette.LogLevelTraceColor, 0.12);
        palette.LogPlainLevelColor = blend(tint, palette.LogPlainLevelColor, 0.12);
        palette.LogMessagePlainColor = blend(tint, palette.LogMessagePlainColor, 0.10);
        palette.LogMessageDebugColor = blend(tint, palette.LogMessageDebugColor, 0.12);
        palette.LogMessageTraceColor = blend(tint, palette.LogMessageTraceColor, 0.12);
        palette.LogHeaderTextColor = palette.MutedColor;

        palette.InfoColor = ink;
        palette.LinkHoverColor = withBlack(ink, 0.18);
        palette.NavActiveColor = ink;
        palette.NavHoverColor = ink;

        palette.ActionBackColor = raw;
        palette.ActionTextColor = lightAccent ? palette.TextColor : [255, 255, 255];
        palette.ActionHoverColor = lightAccent ? withBlack(raw, 0.06) : withWhite(raw, 0.10);
        palette.ActionPressedColor = withBlack(raw, lightAccent ? 0.14 : 0.18);
        palette.ActionBorderColor = withBlack(raw, lightAccent ? 0.20 : 0.15);

        palette.ToggleBackColor = withWhite(raw, 0.82);
        palette.ToggleHoverColor = withWhite(raw, 0.75);
        palette.TogglePressedColor = withWhite(raw, 0.68);
        palette.ToggleBorderColor = ink;
        palette.ToggleTextColor = ink;

        palette.HeaderButtonHoverBack = [18, ink[0], ink[1], ink[2]];
        palette.HeaderButtonHoverIcon = ink;

        palette.CheckAccent = ink;
        palette.CheckCheckedTop = withWhite(raw, 0.28);
        palette.CheckCheckedBottom = raw;
        palette.CheckCheckedHoverTop = withWhite(raw, 0.38);
        palette.CheckCheckedHoverBottom = withWhite(raw, 0.08);
        palette.CheckCheckedDisabledTop = blend(withWhite(raw, 0.45), palette.WindowBackColor, 0.45);
        palette.CheckCheckedDisabledBottom = blend(withWhite(raw, 0.35), palette.WindowBackColor, 0.38);
        palette.CheckCheckedDisabledBorder = blend(ink, palette.WindowBackColor, 0.45);
        palette.CheckCheckedDisabledTick = [240, 244, 248];
        palette.CheckTickColor = lightAccent ? palette.TextColor : [255, 255, 255];
        palette.CheckUncheckedHoverBottom = withWhite(raw, 0.92);

        palette.ArrowAccentColor = ink;
        palette.ArrowHoverBackColor = ink;
        palette.TrackActiveColor = ink;
        palette.TrackFocusColor = ink;

        palette.LogSelectedColor = withWhite(ink, 0.82);
        palette.LogChipActiveBackColor = withWhite(ink, 0.82);
        palette.LogChipHoverColor = withWhite(ink, 0.90);
        palette.LogLatestBackColor = withWhite(ink, 0.82);
        palette.LogLatestBorderColor = ink;
        palette.LogLevelInfoColor = ink;
        palette.LogMessageInfoColor = withBlack(ink, 0.15);
    }

    // Port of ThemePalette.ApplyAccentDark
    function applyAccentDark(palette, accent) {
        const raw = accent.slice();
        const b0 = brightness(raw);
        const bright = b0 < 0.68 ? withWhite(raw, (0.68 - b0) / Math.max(0.01, 1.0 - b0)) : raw;
        const tint = raw;
        const softText = blend(bright, [255, 255, 255], 0.10);

        palette.WindowBackColor = blend(tint, palette.WindowBackColor, 0.12);
        palette.HeaderTopColor = blend(tint, palette.HeaderTopColor, 0.22);
        palette.HeaderBottomColor = blend(tint, palette.HeaderBottomColor, 0.22);
        palette.HeaderBorderColor = blend(tint, palette.HeaderBorderColor, 0.16);
        palette.HeaderTextColor = softText;
        palette.HeadingColor = softText;
        palette.TextColor = blend(bright, palette.TextColor, 0.12);
        palette.MutedColor = blend(bright, palette.MutedColor, 0.14);
        palette.InputBackColor = blend(tint, palette.InputBackColor, 0.12);
        palette.FieldBorderColor = blend(tint, palette.FieldBorderColor, 0.20);

        palette.SecondaryBackColor = blend(tint, palette.SecondaryBackColor, 0.14);
        palette.SecondaryHoverColor = blend(tint, palette.SecondaryHoverColor, 0.18);
        palette.SecondaryPressedColor = blend(tint, palette.SecondaryPressedColor, 0.12);
        palette.SecondaryBorderColor = blend(tint, palette.SecondaryBorderColor, 0.20);
        palette.SecondaryTextColor = blend(bright, palette.SecondaryTextColor, 0.12);

        palette.NavActiveColor = softText;
        palette.NavHoverColor = softText;
        palette.LinkHoverColor = softText;
        palette.CloseIconColor = blend(bright, palette.CloseIconColor, 0.12);
        palette.CloseDisabledIconColor = blend(bright, palette.CloseDisabledIconColor, 0.10);
        palette.HeaderButtonHoverBack = [30, bright[0], bright[1], bright[2]];
        palette.HeaderButtonHoverIcon = softText;

        palette.CheckUncheckedTop = blend(tint, palette.CheckUncheckedTop, 0.18);
        palette.CheckUncheckedBottom = blend(tint, palette.CheckUncheckedBottom, 0.14);
        palette.CheckUncheckedHoverTop = blend(tint, palette.CheckUncheckedHoverTop, 0.22);
        palette.CheckUncheckedHoverBottom = blend(tint, palette.CheckUncheckedHoverBottom, 0.16);
        palette.CheckUncheckedBorder = blend(tint, palette.CheckUncheckedBorder, 0.22);
        palette.CheckUncheckedDisabledTop = blend(tint, palette.CheckUncheckedDisabledTop, 0.12);
        palette.CheckUncheckedDisabledBottom = blend(tint, palette.CheckUncheckedDisabledBottom, 0.10);
        palette.CheckUncheckedDisabledBorder = blend(tint, palette.CheckUncheckedDisabledBorder, 0.16);
        palette.CheckDisabledText = blend(bright, palette.CheckDisabledText, 0.12);

        palette.ArrowIconColor = blend(bright, palette.ArrowIconColor, 0.10);
        palette.ArrowDisabledColor = blend(bright, palette.ArrowDisabledColor, 0.10);
        palette.ScrollThumbColor = blend(tint, palette.ScrollThumbColor, 0.25);
        palette.ScrollThumbHoverColor = blend(tint, palette.ScrollThumbHoverColor, 0.25);
        palette.ScrollTrackColor = blend(tint, palette.ScrollTrackColor, 0.14);
        palette.TrackLineColor = blend(tint, palette.TrackLineColor, 0.20);
        palette.TrackThumbFill = blend(bright, palette.TrackThumbFill, 0.08);

        palette.TipBackColor = blend(tint, palette.TipBackColor, 0.16);
        palette.TipTextColor = blend(bright, palette.TipTextColor, 0.10);
        palette.TipBorderColor = blend(bright, palette.TipBorderColor, 0.25);

        palette.LogBackgroundColor = blend(tint, palette.LogBackgroundColor, 0.10);
        palette.LogHeaderLineColor = blend(tint, palette.LogHeaderLineColor, 0.18);
        palette.LogTimeColor = blend(bright, palette.LogTimeColor, 0.12);
        palette.LogCategoryColor = blend(bright, palette.LogCategoryColor, 0.12);
        palette.LogHoverColor = blend(tint, palette.LogHoverColor, 0.14);
        palette.LogChipBackColor = blend(tint, palette.LogChipBackColor, 0.14);
        palette.LogChipBorderColor = blend(tint, palette.LogChipBorderColor, 0.20);
        palette.LogChipAllColor = blend(bright, palette.LogChipAllColor, 0.12);
        palette.LogLevelDebugColor = blend(bright, palette.LogLevelDebugColor, 0.12);
        palette.LogLevelTraceColor = blend(bright, palette.LogLevelTraceColor, 0.12);
        palette.LogPlainLevelColor = blend(bright, palette.LogPlainLevelColor, 0.12);
        palette.LogMessagePlainColor = blend(bright, palette.LogMessagePlainColor, 0.12);
        palette.LogMessageDebugColor = blend(bright, palette.LogMessageDebugColor, 0.12);
        palette.LogMessageTraceColor = blend(bright, palette.LogMessageTraceColor, 0.12);
        palette.LogHeaderTextColor = palette.MutedColor;

        palette.InfoColor = bright;

        palette.ActionBackColor = blend(bright, [30, 42, 54], 0.28);
        palette.ActionHoverColor = blend(bright, [30, 42, 54], 0.42);
        palette.ActionPressedColor = blend(bright, [20, 28, 38], 0.20);
        palette.ActionBorderColor = blend(bright, [20, 28, 38], 0.42);
        palette.ActionTextColor = [255, 255, 255];

        palette.ToggleBackColor = blend(bright, [30, 42, 54], 0.35);
        palette.ToggleHoverColor = blend(bright, [30, 42, 54], 0.48);
        palette.TogglePressedColor = blend(bright, [30, 42, 54], 0.28);
        palette.ToggleBorderColor = bright;
        palette.ToggleTextColor = [255, 255, 255];

        palette.CheckAccent = bright;
        palette.CheckCheckedTop = blend(bright, [255, 255, 255], 0.82);
        palette.CheckCheckedBottom = blend(bright, [0, 0, 0], 0.58);
        palette.CheckCheckedHoverTop = withWhite(palette.CheckCheckedTop, 0.08);
        palette.CheckCheckedHoverBottom = withWhite(palette.CheckCheckedBottom, 0.08);
        palette.CheckCheckedDisabledTop = blend(bright, [40, 50, 62], 0.32);
        palette.CheckCheckedDisabledBottom = blend(bright, [28, 36, 46], 0.24);
        palette.CheckCheckedDisabledBorder = blend(bright, [40, 50, 62], 0.42);
        palette.CheckCheckedDisabledTick = [145, 156, 169];
        palette.CheckTickColor = [255, 255, 255];

        palette.ArrowAccentColor = bright;
        palette.ArrowHoverBackColor = bright;
        palette.TrackActiveColor = bright;
        palette.TrackFocusColor = bright;
        palette.TrackThumbBorder = blend(bright, [30, 42, 54], 0.55);

        palette.LogSelectedColor = blend(bright, [26, 32, 40], 0.22);
        palette.LogChipActiveBackColor = blend(bright, [26, 32, 40], 0.24);
        palette.LogChipHoverColor = blend(bright, [26, 32, 40], 0.12);
        palette.LogLatestBackColor = blend(bright, [26, 32, 40], 0.30);
        palette.LogLatestBorderColor = bright;
        palette.LogLevelInfoColor = bright;
        palette.LogMessageInfoColor = withWhite(bright, 0.35);
    }

    const PRESETS = [
        { id: "mono", ru: "Ч/Б", en: "B&W", accent: null, swatch: "#e8e8e8" },
        { id: "blue", ru: "Синий", en: "Blue", accent: [0, 103, 192], swatch: "#3d8ee0" },
        { id: "violet", ru: "Фиолетовый", en: "Violet", accent: [124, 105, 186], swatch: "#7c69ba" },
        { id: "teal", ru: "Бирюзовый", en: "Teal", accent: [15, 143, 153], swatch: "#1aa5ad" },
        { id: "green", ru: "Зелёный", en: "Green", accent: [46, 158, 91], swatch: "#3bab67" },
        { id: "amber", ru: "Янтарный", en: "Amber", accent: [201, 138, 22], swatch: "#d49a2a" },
        { id: "rose", ru: "Розовый", en: "Rose", accent: [194, 75, 130], swatch: "#cc5b91" },
        { id: "red", ru: "Красный", en: "Red", accent: [199, 67, 67], swatch: "#d24c4c" }
    ];

    function getPreset(id) {
        return PRESETS.find((p) => p.id === id) || PRESETS[0];
    }

    function build(theme, id) {
        const preset = getPreset(id);
        const base = theme === "light" ? BASE_LIGHT : BASE_DARK;
        const palette = {};
        Object.keys(base).forEach((key) => {
            palette[key] = Array.isArray(base[key]) && base[key].length === 3 ? base[key].slice() : base[key];
        });
        if (preset.id === "mono") {
            Object.keys(palette).forEach((key) => {
                if (Array.isArray(palette[key]) && palette[key].length === 3) palette[key] = grayOf(palette[key]);
            });
        } else if (preset.accent && (preset.accent[0] !== DEFAULT_ACCENT[0] || preset.accent[1] !== DEFAULT_ACCENT[1] || preset.accent[2] !== DEFAULT_ACCENT[2])) {
            if (theme === "light") applyAccentLight(palette, preset.accent);
            else applyAccentDark(palette, preset.accent);
        }
        const vars = {};
        Object.keys(VAR_MAP).forEach((name) => {
            const color = palette[VAR_MAP[name]];
            if (Array.isArray(color) && color.length === 3) vars[name] = rgb(color);
        });
        return vars;
    }

    function accentRgb(id) {
        const preset = getPreset(id);
        return preset.accent ? preset.accent.slice() : [128, 128, 128];
    }

    window.WotboPalette = {
        presets: PRESETS,
        defaultId: "mono",
        getPreset,
        build,
        accentRgb
    };
})();
