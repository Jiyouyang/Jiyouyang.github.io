// Browser ABI. UiUi resolves materials and integrates motion; IPR builds both
// uniform blocks for its unmodified WebGL2 SDF glass passes.
#include "UiUi/Animation/Spring.h"
#include "Source/Glass/GlassMaterialProvider/GlassMaterialProvider.h"
#include "Scene/GlassBackgroundFilter.h"
#include "Scene/GlassForegroundFilter.h"
#include "Rendering/GlassBackgroundRender.h"
#include "Rendering/GlassForegroundRender.h"
#include <numbers>
#include "apply.inc"

using namespace uiui::detail::glass;
using namespace ipr::rendering;
static GlassBackgroundParams background;
static GlassForegroundParams foreground;
static double state[2];

extern "C" double* spring(double x, double v, double target, double response, double damping, double dt) {
    uiui::Spring::fromResponse(response, damping).update(x, v, target, dt);
    state[0] = x;
    state[1] = v;
    return state;
}

extern "C" GlassBackgroundParams* material(int kind, int dark, double w, double h,
                                         int width, int height, double scale, double lift) {
    const auto recipe = GlassMaterialProvider::resolve({
        static_cast<GlassVariant>(kind), {w,h},
        dark ? uiui::UserInterfaceStyle::Dark : uiui::UserInterfaceStyle::Light, {}, scale});
    const auto glass = ResolvedGlass::interpolated(ResolvedGlass::identity(),recipe,lift);
    ipr::GlassBackgroundFilter bg;
    applyBackground(bg,glass);
    applyDropShadow(bg,glass);
    GlassBackgroundContext ctx;
    ctx.sdf = true;
    ctx.sourceWidth = width;
    ctx.sourceHeight = height;
    ctx.sourceScale = scale;
    background = glassBackgroundRender(bg.inputs(),ctx).params;
    ipr::GlassForegroundFilter fg;
    applyForeground(fg,glass);
    fg.setRefractionAmount(glass.contentLensingAmount);
    fg.setRefractionHeight(glass.contentLensingHeight);
    foreground = glassForegroundRender(fg.inputs(),{{},float(scale),width,height});
    return &background;
}
extern "C" GlassForegroundParams* content() { return &foreground; }

// No scene graph is attached to these transient filters. The browser
// schedules draws, so the owner invalidation path must never be called.
namespace ipr {
uint64_t nextRenderID() { static uint64_t id; return ++id; }
void Layer::setNeedsRedraw() { __builtin_trap(); }
}
