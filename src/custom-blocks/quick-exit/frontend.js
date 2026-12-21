(() => {
	const quickExit = (currentTabUrl, newTabUrl) => {
		document.documentElement.style.visibility = "hidden";

		// Prevent referrer information being sent to either destination.
		let referrerPolicy = document.querySelector('meta[name="referrer"]');

		if (!referrerPolicy) {
			referrerPolicy = document.createElement("meta");
			referrerPolicy.name = "referrer";
			referrerPolicy.content = "no-referrer";

			document.head.appendChild(referrerPolicy);
		} else {
			referrerPolicy.content = "no-referrer";
		}
		try {
			const newTab = window.open("about:blank", "_blank");

			if (newTab) {
				newTab.opener = null;
				newTab.location.replace(newTabUrl);
				newTab.focus();
			}
		} finally {
			window.location.replace(currentTabUrl);
		}
	};

	const initialiseQuickExit = () => {
		const blocks = document.querySelectorAll(".wbb-quick-exit");

		if (!blocks.length) {
			return;
		}

		const announcementText = blocks[0].dataset.announcement;

		if (announcementText && !document.getElementById("wbb-quick-exit-announcement")) {
			const announcement = document.createElement("p");

			announcement.className = "wbb:sr-only";
			announcement.id = "wbb-quick-exit-announcement";
			announcement.textContent = announcementText;

			document.body.prepend(announcement);
		}

		let exiting = false;

		const exit = button => {
			if (exiting) {
				return;
			}

			exiting = true;

			quickExit(button.href, button.dataset.newTabUrl);
		};

		blocks.forEach(block => {
			const placeholder = block.querySelector(".wbb-quick-exit__placeholder");

			const control = block.querySelector(".wbb-quick-exit__control");

			const button = block.querySelector(".wbb-quick-exit__button");

			if (!placeholder || !control || !button) {
				return;
			}

			button.addEventListener("click", event => {
				event.preventDefault();
				exit(button);
			});

			if (block.dataset.floating !== "true") {
				return;
			}

			let isFloating = false;
			let frameRequested = false;

			const getTopOffset = () => {
				const adminBar = document.getElementById("wpadminbar");

				if (!adminBar) {
					return 8;
				}

				return Math.max(0, adminBar.getBoundingClientRect().bottom) + 8;
			};

			const updatePosition = () => {
				frameRequested = false;

				const rect = placeholder.getBoundingClientRect();
				const top = getTopOffset();

				if (rect.top <= top) {
					if (!isFloating) {
						placeholder.style.minHeight = `${rect.height}px`;
						placeholder.style.minWidth = `${rect.width}px`;

						control.style.width = `${rect.width}px`;

						const hadFocus = document.activeElement === button;

						document.body.appendChild(control);

						if (hadFocus) {
							button.focus({
								preventScroll: true,
							});
						}

						control.classList.add("wbb-quick-exit__control--floating");

						isFloating = true;
					}

					control.style.top = `${top}px`;
					control.style.left = `${rect.left}px`;
					control.style.width = `${rect.width}px`;

					placeholder.style.minHeight = `${control.getBoundingClientRect().height}px`;
				} else if (isFloating) {
					const hadFocus = document.activeElement === button;

					placeholder.appendChild(control);

					if (hadFocus) {
						button.focus({
							preventScroll: true,
						});
					}

					control.classList.remove("wbb-quick-exit__control--floating");

					control.style.removeProperty("top");
					control.style.removeProperty("left");
					control.style.removeProperty("width");

					placeholder.style.removeProperty("min-height");
					placeholder.style.removeProperty("min-width");

					isFloating = false;
				}
			};

			const requestUpdate = () => {
				if (frameRequested) {
					return;
				}

				frameRequested = true;

				window.requestAnimationFrame(updatePosition);
			};

			window.addEventListener("scroll", requestUpdate, {
				passive: true,
			});

			window.addEventListener("resize", requestUpdate);

			if ("ResizeObserver" in window) {
				const observer = new ResizeObserver(requestUpdate);

				observer.observe(placeholder);
			}

			updatePosition();
		});

		// Press Shift three times within two seconds.
		let shiftPresses = 0;
		let shiftTimer = null;
		let shiftHeld = false;

		const updateIndicators = () => {
			document.querySelectorAll(".wbb-quick-exit__indicators").forEach(indicators => {
				Array.from(indicators.children).forEach((indicator, index) => {
					indicator.classList.toggle("is-active", index < shiftPresses);
				});
			});
		};

		const resetShiftPresses = () => {
			window.clearTimeout(shiftTimer);

			shiftTimer = null;
			shiftPresses = 0;

			updateIndicators();
		};

		document.addEventListener(
			"keydown",
			event => {
				if (event.repeat || event.isComposing) {
					return;
				}

				if (event.key !== "Shift") {
					resetShiftPresses();
					return;
				}

				if (shiftHeld) {
					return;
				}

				shiftHeld = true;
				shiftPresses++;

				updateIndicators();

				if (shiftPresses === 1) {
					shiftTimer = window.setTimeout(resetShiftPresses, 2000);
				}

				if (shiftPresses >= 3) {
					window.clearTimeout(shiftTimer);

					const button = document.querySelector(".wbb-quick-exit__button");

					if (button) {
						event.preventDefault();
						exit(button);
					}
				}
			},
			true,
		);

		document.addEventListener(
			"keyup",
			event => {
				if (event.key === "Shift") {
					shiftHeld = false;
				}
			},
			true,
		);

		window.addEventListener("blur", () => {
			shiftHeld = false;
			resetShiftPresses();
		});
	};

	// quickExit function

	// initialiseQuickExit function

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initialiseQuickExit);
	} else {
		initialiseQuickExit();
	}
})();
