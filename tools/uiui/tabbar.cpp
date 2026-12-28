// Site entry point for the stock UiUiWeb host and IPR renderer. No material,
// gesture or animation implementation lives here. See TabBarDemo.cpp upstream.
#include <UiUiCanvasHost.h>
#include <UiUi/Views/TabBar/TabBar.h>
#include <UiUi/Views/Control/Control.h>
#include "KitGallery/Darwin/KitGallery/Gallery/Drawing/GalleryCanvas.h"
#include "Scene/ImageContent.h"
#include <emscripten/emscripten.h>

// GalleryCanvas owns the 3x canvas and converts it to an IPR image. Supply the
// website's four template masks and a strip of the page instead of gallery art.
EM_JS(void, paintSiteContent, (int index, int selected), {
    globalThis.jyPaint(globalThis.galleryCanvas.context, index, selected);
});

namespace {
class SiteBar final : public uiui::View {
public:
    std::shared_ptr<uiui::TabBar> tabs = std::make_shared<uiui::TabBar>();
    std::shared_ptr<uiui::View> page = std::make_shared<uiui::View>();

    void layoutSubviews() override {
        page->setFrame(bounds());
        const auto size = bounds().size;
        tabs->setFrame({0, (size.height - 62) / 2, size.width, 62});
    }

    void templates() {
        std::vector<uiui::TabBarItem> items;
        for (int i = 0; i < 4; ++i) {
            const auto mask = [i](bool selected) {
                return makeGalleryImageContent({94, 54}, [=](GalleryCanvas &) {
                    paintSiteContent(i, selected);
                });
            };
            items.push_back({std::to_string(i), "", mask(false), true, mask(true)});
        }
        tabs->setItems(std::move(items));
    }
};
std::shared_ptr<SiteBar> site;
}

extern "C" {
EMSCRIPTEN_KEEPALIVE void jy_background(int width, int height) {
    site->page->layer()->setContent(makeGalleryImageContent(
        {double(width), double(height)}, [](GalleryCanvas &) { paintSiteContent(-1, false); }
    ));
}

EMSCRIPTEN_KEEPALIVE void jy_templates() { site->templates(); }

EMSCRIPTEN_KEEPALIVE void jy_accent(int rgb) {
    if (rgb < 0) site->tabs->setTintColor(std::nullopt);
    else site->tabs->setTintColor(uiui::Color(
        ((rgb >> 16) & 255) / 255.f, ((rgb >> 8) & 255) / 255.f, (rgb & 255) / 255.f));
}

EMSCRIPTEN_KEEPALIVE void jy_select(int index) {
    if (index >= 0 && index < 4 && site->tabs->selectedIndex() != size_t(index))
        site->tabs->setSelectedIndex(index);
}

// The DOM clips the rectangular canvas to the actual animated frames. Read the
// geometry from the native controls, including the platter's contact transform.
EMSCRIPTEN_KEEPALIVE const double *jy_frames() {
    static double rects[12];
    auto platter = site->tabs->itemPlatterView();
    auto project = [&](int offset, ipr::Rect rect) {
        auto start = platter->convertDrawnPointToView(rect.origin, site);
        auto end = platter->convertDrawnPointToView(
            {rect.origin.x + rect.size.width, rect.origin.y + rect.size.height}, site);
        if (!start || !end) return;
        rects[offset] = start->x;
        rects[offset+1] = start->y;
        rects[offset+2] = end->x - start->x;
        rects[offset+3] = end->y - start->y;
    };
    project(0, platter->bounds());
    auto lens = site->tabs->selectionRect();
    lens.origin.x -= platter->outermostLayer()->layoutOrigin().x;
    lens.origin.y -= platter->outermostLayer()->layoutOrigin().y;
    project(4, lens);
    // A web grid divides the available space equally. UiUi uses overlapping
    // item frames instead. Forward input relative to its actual item centers.
    const auto items = site->tabs->itemViews();
    for (size_t i = 0; i < items.size() && i < 4; ++i) {
        const auto size = items[i]->bounds().size;
        auto center = items[i]->convertDrawnPointToView({size.width / 2, size.height / 2}, site);
        if (center) rects[8 + i] = center->x;
    }
    return rects;
}
}

int startControls();
EM_JS(int, controlsHost, (), { return globalThis.jyControls ? 1 : 0; });

int main() {
    if (controlsHost()) return startControls();
    site = std::make_shared<SiteBar>();
    site->page->setUserInteractionEnabled(false);
    site->addSubview(site->page);
    site->templates();
    site->addSubview(site->tabs);
    static const auto host = uiui::CanvasHost::start("#canvas", site);
    return 0;
}
