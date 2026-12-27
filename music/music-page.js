for (const button of document.querySelectorAll(".video-play")) {
            button.addEventListener("click", () => {
                const player = document.createElement("iframe");
                player.src = `https://www.youtube-nocookie.com/embed/${button.dataset.videoId}?autoplay=1&rel=0`;
                player.title = button.dataset.videoTitle;
                player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
                player.allowFullscreen = true;
                player.loading = "lazy";
                player.referrerPolicy = "strict-origin-when-cross-origin";
                button.closest(".video-stage").replaceChildren(player);
            });
        }
