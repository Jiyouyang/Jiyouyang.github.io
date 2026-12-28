// A single UiUi scene for the currently active web control. The page owns
// focus and actions. Use KitGallery's canvas for localised template images.
#include <UiUiCanvasHost.h>
#include <UiUi/Views/Button/Button.h>
#include <UiUi/Views/SegmentedControl/SegmentedControl.h>
#include <UiUi/Views/Switch/Switch.h>
#include "KitGallery/Darwin/KitGallery/Gallery/Drawing/GalleryCanvas.h"
#include "Scene/ImageContent.h"
#include <emscripten/emscripten.h>

EM_JS(void, drawControl, (int item), {
    globalThis.jyPaint(globalThis.galleryCanvas.context, item);
});

namespace {
using namespace uiui;
std::shared_ptr<View> scene, surface, content, control;
std::shared_ptr<LiquidLensView> lens;
std::shared_ptr<Switch> toggle;
std::shared_ptr<Button> button;
std::shared_ptr<SegmentedControl> segments;

auto image(ipr::Size size, int item) {
    auto content = makeGalleryImageContent(size, [item](GalleryCanvas &) { drawControl(item); });
    return Image::fromSource(content->source(), 3)->withRenderingMode(ImageRenderingMode::AlwaysOriginal);
}
}

int startControls() {
    scene = std::make_shared<View>();
    surface = std::make_shared<View>();
    surface->setUserInteractionEnabled(false);
    scene->addSubview(surface);
    content = std::make_shared<View>();
    content->setUserInteractionEnabled(false);
    scene->addSubview(content);
    static const auto host = CanvasHost::start("#canvas", scene);
    return 0;
}

extern "C" {
EMSCRIPTEN_KEEPALIVE void jy_clear_control() {
    if (lens) lens->forceUnliftWithoutAnimations();
    if (control) control->removeFromSuperview();
    control.reset();
    segments.reset();
    button.reset();
    toggle.reset();
    lens.reset();
    surface->layer()->setContent(nullptr);
    content->layer()->setContent(nullptr);
}

// The adapter provides a 16pt gutter for the lifted material.
EMSCRIPTEN_KEEPALIVE void jy_control(int kind, double width, double height, int count, int selected) {
    jy_clear_control();
    const ipr::Rect box{16, 16, width, height};
    const ipr::Rect full{0, 0, width + 32, height + 32};
    surface->setFrame(full);
    surface->layer()->setContent(makeGalleryImageContent(full.size, [](GalleryCanvas &) { drawControl(-1); }));
    if (kind == 1) {
        segments = std::make_shared<SegmentedControl>();
        control = segments;
        segments->setFrame(box);
        scene->addSubview(segments);
        std::vector<Segment> items;
        for (int i = 0; i < count; ++i)
            items.push_back({"", image({width / count, height}, i)});
        segments->setSegments(std::move(items));
        segments->setSelectedSegmentIndex(selected);
        lens = segments->liquidLensView();
    } else if (kind == 2) {
        lens = std::make_shared<LiquidLensView>(LiquidLensStyle::Small);
        control = lens;
        lens->setFrame(full);
        scene->addSubview(lens);
        // Separate the template from the backdrop, like TabBar's selected
        // content. Replaying the framebuffer into itself is invalid in WebGL.
        content->setFrame(full);
        content->layer()->setContent(makeGalleryImageContent(full.size, [](GalleryCanvas &) { drawControl(-2); }));
        lens->setLiftedContent(content->layer());
        lens->setWarpsContentBelow(false);
        lens->setLensGeometry({width / 2 + 16, height / 2 + 16}, box.size, {width + 20, height + 12});
        lens->setLifted(true);
    } else if (kind == 3) {
        toggle = std::make_shared<Switch>();
        control = toggle;
        toggle->setFrame(box);
        scene->addSubview(toggle);
        toggle->setOn(selected != 0);
        lens = toggle->liquidLensView();
    } else {
        button = std::make_shared<Button>(ButtonType::System);
        control = button;
        button->setFrame(box);
        scene->addSubview(button);
        button->setImage(image(box.size, 0));
        button->setHighlighted(true);
    }
    control->layoutIfNeeded();
}

EMSCRIPTEN_KEEPALIVE void jy_release_control(int selected) {
    if (toggle) toggle->setOn(selected != 0, true);
    else if (button) button->setHighlighted(false);
    else if (segments) segments->setSelectedSegmentIndex(selected, true);
    else if (lens) lens->setLifted(false);
}

EMSCRIPTEN_KEEPALIVE const double *jy_control_bounds() {
    static double bounds[8];
    if (!control) return nullptr;
    ipr::Rect rect{16, 16, control->bounds().size.width, control->bounds().size.height};
    if (lens) {
        rect = lens->projectedLensRect();
        const auto origin = lens->convertDrawnPointToView(rect.origin, scene);
        if (origin) rect.origin = *origin;
    }
    bounds[0] = rect.origin.x;
    bounds[1] = rect.origin.y;
    bounds[2] = rect.size.width;
    bounds[3] = rect.size.height;
    if (toggle) {
        bounds[4] = 16;
        bounds[5] = 16;
        bounds[6] = 63;
        bounds[7] = 28;
    }
    return bounds;
}
}
