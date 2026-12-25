export interface MenuOptions {
  onSelect?: (selectedMenuItemEl: HTMLElement) => void;
}

export class Menu {
  menuEl: HTMLElement;
  menuItemEls: HTMLElement[];
  menuButtonEl: HTMLElement;

  isOpen = false;

  options?: MenuOptions;

  constructor(menuEl: HTMLElement, options?: MenuOptions) {
    this.options = options;
    this.menuEl = menuEl;
    this.menuItemEls = Array.from(menuEl.querySelectorAll<HTMLElement>('[role^="menuitem"]'));

    const menuButtonEl = document.querySelector<HTMLElement>(`[aria-controls="${menuEl.id}"]`);
    if (!menuButtonEl) {
      throw new Error(`Menu button for menu "${menuEl.id}" not found`);
    }
    this.menuButtonEl = menuButtonEl;

    this.#attachEvents();
  }

  open() {
    this.menuEl.classList.remove("hidden");
    this.menuButtonEl.setAttribute("aria-expanded", "true");
    this.isOpen = true;
  }

  close() {
    this.menuEl.classList.add("hidden");
    this.menuButtonEl.setAttribute("aria-expanded", "false");
    this.isOpen = false;
  }

  #selectItem(selectedMenuItemEl: HTMLElement) {
    if (selectedMenuItemEl.role === "menuitemcheckbox") {
      const isChecked = selectedMenuItemEl.getAttribute("aria-checked") === "true";
      selectedMenuItemEl.setAttribute("aria-checked", isChecked ? "false" : "true");
    }

    if (selectedMenuItemEl.role === "menuitemradio") {
      for (const menuItemEl of this.menuItemEls) {
        menuItemEl.setAttribute(
          "aria-checked",
          menuItemEl === selectedMenuItemEl ? "true" : "false",
        );
      }
    }
    this.options?.onSelect?.(selectedMenuItemEl);
  }

  #attachEvents() {
    this.menuEl.addEventListener("focusout", this.#handleMenuFocusOut.bind(this));

    this.menuButtonEl.addEventListener("click", this.#handleMenuButtonClick.bind(this));
    this.menuButtonEl.addEventListener("keydown", this.#handleMenuButtonKeyDown.bind(this));

    for (const menuItemEl of this.menuItemEls) {
      menuItemEl.addEventListener("click", this.#handleMenuItemClick.bind(this));
      menuItemEl.addEventListener("keydown", this.#handleMenuItemKeyDown.bind(this));
      menuItemEl.addEventListener("mouseover", this.#handleMenuItemMouseOver.bind(this));
    }

    window.addEventListener("keydown", this.#handleWindowKeyDown.bind(this));
    window.addEventListener("pointerdown", this.#handleWindowPointerDown.bind(this));
  }

  #handleMenuFocusOut(event: FocusEvent) {
    if (event.relatedTarget instanceof Node && !this.menuEl.contains(event.relatedTarget)) {
      this.close();
    }
  }

  #handleMenuButtonClick() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  #handleMenuButtonKeyDown(event: KeyboardEvent) {
    event.preventDefault();
    switch (event.key) {
      case " ":
      case "Enter":
      case "ArrowDown":
        this.open();
        this.menuItemEls.at(0)?.focus();
        break;
      case "ArrowUp":
        this.open();
        this.menuItemEls.at(-1)?.focus();
        break;
    }
  }

  #handleMenuItemClick(event: MouseEvent) {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    this.#selectItem(event.currentTarget);
    this.close();
    this.menuButtonEl.focus();
  }

  #handleMenuItemKeyDown(event: KeyboardEvent) {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    const menuItemEl = event.currentTarget;

    switch (event.key) {
      case "Enter":
        this.#selectItem(menuItemEl);
        this.close();
        requestAnimationFrame(() => {
          this.menuButtonEl.focus();
        });
        break;
      case " ":
        this.#selectItem(menuItemEl);

        if (menuItemEl.role === "menuitem") {
          this.close();
          requestAnimationFrame(() => {
            this.menuButtonEl.focus();
          });
        }
        break;
      case "ArrowDown":
        {
          const currentFocusedIndex = this.menuItemEls.indexOf(menuItemEl);
          const newFocusedIndex =
            currentFocusedIndex === this.menuItemEls.length - 1 ? 0 : currentFocusedIndex + 1;
          this.menuItemEls.at(newFocusedIndex)?.focus();
        }
        break;
      case "ArrowUp":
        {
          const currentFocusedIndex = this.menuItemEls.indexOf(menuItemEl);
          const newFocusedIndex =
            currentFocusedIndex === 0 ? this.menuItemEls.length - 1 : currentFocusedIndex - 1;
          this.menuItemEls.at(newFocusedIndex)?.focus();
        }
        break;
      case "Home":
        this.menuItemEls.at(0)?.focus();
        break;
      case "End":
        this.menuItemEls.at(-1)?.focus();
        break;
      default:
        if (/^[a-zA-Z]$/.test(event.key)) {
          const char = event.key.toLowerCase();
          const matchedMenuItemEl = this.menuItemEls.find(
            (el) => menuItemEl !== el && el.textContent?.trim().toLowerCase().startsWith(char),
          );
          matchedMenuItemEl?.focus();
        }
    }
  }

  #handleMenuItemMouseOver(event: MouseEvent) {
    if (!(event.currentTarget instanceof HTMLElement)) return;
    event.currentTarget.focus();
  }

  #handleWindowKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && this.isOpen) {
      this.close();
      this.menuButtonEl.focus();
    }
  }

  #handleWindowPointerDown(event: PointerEvent) {
    if (
      this.isOpen &&
      event.target instanceof Node &&
      !this.menuEl.contains(event.target) &&
      !this.menuButtonEl.contains(event.target)
    ) {
      this.close();
    }
  }
}
