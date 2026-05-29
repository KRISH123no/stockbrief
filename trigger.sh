#!/bin/bash
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Open Claude Desktop directly to projects
open "claude://projects"
sleep 3

osascript <<EOF
tell application "Claude" to activate
delay 2

tell application "System Events"
  tell process "Claude"
    
    set found to false
    set allUI to entire contents of window 1
    
    -- Try name match
    repeat with el in allUI
      try
        if name of el contains "StockBrief" then
          click el
          set found to true
          delay 2
          exit repeat
        end if
      end try
    end repeat
    
    -- Try value match
    if not found then
      repeat with el in allUI
        try
          if value of el contains "StockBrief" then
            click el
            set found to true
            delay 2
            exit repeat
          end if
        end try
      end repeat
    end if

    -- Try description match
    if not found then
      repeat with el in allUI
        try
          if description of el contains "StockBrief" then
            click el
            set found to true
            delay 2
            exit repeat
          end if
        end try
      end repeat
    end if

    delay 1

    -- Find text input area
    set inputFound to false
    set allUI2 to entire contents of window 1
    repeat with el in allUI2
      try
        if role of el is "AXTextArea" then
          click el
          set inputFound to true
          exit repeat
        end if
      end try
    end repeat

    -- Fallback: click bottom center
    if not inputFound then
      set winPos to position of window 1
      set winSize to size of window 1
      set clickX to (item 1 of winPos) + (item 1 of winSize) / 2
      set clickY to (item 2 of winPos) + (item 2 of winSize) - 55
      click at {clickX, clickY}
    end if

    delay 0.5

    set projectDir to "$PROJECT_DIR"
    keystroke "Run full NSE morning briefing. Save ONLY the JSON to " & projectDir & "/briefing.json. Do not write anything else in this chat. Reply with only a single checkmark when done."
    delay 0.3
    key code 36

  end tell
end tell
EOF

echo "✓ StockBrief analysis triggered"