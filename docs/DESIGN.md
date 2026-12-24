# Design: how the apps look and feel

White and navy, minimalist: america.gov with an Apple feel. The colors, fonts and dark mode live in [shared/theme.css](../shared/theme.css), and README.md says how to change them. This page covers what a stylesheet can't.

- **Own looks:** Poland Lift (a gym whiteboard, plate colors) and Katie HQ keep theirs. Don't bring them into the shared look. Don't restyle any app unless Stephen asks.
- **Read the note at the top of an app's `<style>`** where it has one: its voice, main idea and layout. Shared theme colors win over any older color notes there.
- **Phone first:** check at about 390px wide. Nothing scrolls sideways. Anything tappable is at least 44px.
- **Order:** the one thing that matters now, then what's next, then closed drop-downs. No long open lists.
- **Color means something:** navy for the main action, gold for a highlight, green, yellow and red only for status. Say it in words too, never by color alone.
- **Words:** short, sentence case, what happens when you tap. No jargon, no exclamation marks to sell a feature.
- **Light and dark** both stay readable. `?theme=dark` or `?theme=light` forces one in Out the Door, Charleston Life, Family Tree and the Bedtime Library.
- **Motion** is small and respects the phone's reduced-motion setting.
- **Plan every screen's other states:** loading, empty, offline (the saved copy, and it says so) and error, each with a next step.

Look at the real screen before you call it done, fix the worst thing, and stop after two rounds.
