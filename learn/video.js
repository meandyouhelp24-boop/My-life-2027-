import { h } from "../ui.js";

function player(v) {
  const frame = (v.vertical
    ? "max-width:300px;aspect-ratio:9/16;margin:0 auto;"
    : "aspect-ratio:16/9;") +
    "position:relative;width:100%;border-radius:14px;overflow:hidden;background:#354B3B center/cover no-repeat url('https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg')";
  const box = h("div", { style: frame });
  const play = h("button", {
    type: "button",
    "aria-label": "Play video: " + v.title,
    style: "position:absolute;inset:0;width:100%;height:100%;border:0;background:rgba(53,75,59,.35);color:#fff;cursor:pointer;display:grid;place-items:center"
  }, h("span", { style: "width:64px;height:64px;border-radius:50%;background:#C99B50;display:grid;place-items:center;font-size:28px;padding-left:4px" }, "\u25B6"));
  play.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + v.id + "?rel=0&playsinline=1&modestbranding=1&autoplay=1";
    f.title = v.title;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0";
    box.replaceChildren(f);
  });
  box.append(play);
  return h("div", { style: "margin:10px 0" }, box,
    h("p", { class: "ln-wl", style: "text-align:center" },
      v.title + " \u00B7 ",
      h("a", { href: "https://www.youtube.com/watch?v=" + v.id, target: "_blank", rel: "noopener" }, "Watch on YouTube")));
}

export const videoBlock = list => h("div", null, list.map(player));
