# lairdscabar

My portfolio, in your terminal.

```bash
npx lairdscabar
```

No install, no dependencies. It opens an interactive view of my projects,
experience, skills and contact details, and `o` will open the matching page
in your browser.

## Keys

| Key | Does |
| --- | --- |
| `1` - `5` | Jump straight to a tab |
| `←` `→` or `h` `l` or `tab` | Move between tabs |
| `↑` `↓` or `k` `j` | Pick an item, or scroll |
| `enter` | Open the selected project or link |
| `o` | Open the current page in your browser |
| `esc` | Back out of a project |
| `g` `G` | Jump to the top or bottom |
| `q` | Quit |

## Options

```bash
npx lairdscabar --plain      # print everything, no interactive UI
npx lairdscabar --no-color   # no colour
npx lairdscabar --help
```

Piping works too, so `npx lairdscabar | less` and `npx lairdscabar > me.txt`
both do the sensible thing: it detects there is no terminal attached and
prints the plain version instead of escape codes.

## Notes

Requires Node 18 or newer. Written in plain Node with ANSI escape codes and
zero dependencies, so `npx` has nothing to resolve and it starts instantly.

Laird Scabar · [lairdscabar.com](https://lairdscabar.com)
