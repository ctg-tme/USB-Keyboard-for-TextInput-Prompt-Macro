/********************************************************
Copyright (c) 2025 Cisco and/or its affiliates.
This software is licensed to you under the terms of the Cisco Sample
Code License, Version 1.1 (the "License"). You may obtain a copy of the
License at
               https://developer.cisco.com/docs/licenses
All use of the material herein must be in accordance with the terms of
the License. All rights not expressly granted by the License are
reserved. Unless required by applicable law or agreed to separately in
writing, software distributed under the License is distributed on an "AS
IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
or implied.
*********************************************************/
/**
 * Description
 *  This is a sample macro that illustrates how to enable a USB Keyboard for use with the TextInput Prompt API
 *  This example can be used for other text interfaces that is accessible via the RoomOS xAPI
 * 
 *  This example will pre-load an action button for you to test with
 * 
 *  When using other Keyboard, you will need to update the Keyboard Map accordingly
 * 
 *  Enabling the Debug Console in the Macro Editor will print incoming keys to the console
 */

import xapi from 'xapi';

/**Keyboard Key Map for the Logitech K400 PLUS
 * 
 * The Key matches the incoming Key of the Keyboard
 * 
 * The Key Value is the Value you want written
 * 
 * Both Uppercase and Lowercase keys must be defined
 */
const logitech_k400_plus_keyMap_EnglishUS = {
  "lowercase": {
    "KEY_A": "a",
    "KEY_B": "b",
    "KEY_C": "c",
    "KEY_D": "d",
    "KEY_E": "e",
    "KEY_F": "f",
    "KEY_G": "g",
    "KEY_H": "h",
    "KEY_I": "i",
    "KEY_J": "j",
    "KEY_K": "k",
    "KEY_L": "l",
    "KEY_M": "m",
    "KEY_N": "n",
    "KEY_O": "o",
    "KEY_P": "p",
    "KEY_Q": "q",
    "KEY_R": "r",
    "KEY_S": "s",
    "KEY_T": "t",
    "KEY_U": "u",
    "KEY_V": "v",
    "KEY_W": "w",
    "KEY_X": "x",
    "KEY_Y": "y",
    "KEY_Z": "z",

    "KEY_0": "0",
    "KEY_1": "1",
    "KEY_2": "2",
    "KEY_3": "3",
    "KEY_4": "4",
    "KEY_5": "5",
    "KEY_6": "6",
    "KEY_7": "7",
    "KEY_8": "8",
    "KEY_9": "9",

    "KEY_GRAVE": "`",
    "KEY_MINUS": "-",
    "KEY_EQUALS": "=",
    "KEY_LEFTBRACE": "[",
    "KEY_RIGHTBRACE": "]",
    "KEY_BACKSLASH": "\\",
    "KEY_SEMICOLON": ";",
    "KEY_APOSTROPHE": "'",
    "KEY_COMMA": ",",
    "KEY_DOT": ".",
    "KEY_SLASH": "/",
    "KEY_SPACE": " ",
    "KEY_EQUAL": "="
  },
  "uppercase": {
    "KEY_A": "A",
    "KEY_B": "B",
    "KEY_C": "C",
    "KEY_D": "D",
    "KEY_E": "E",
    "KEY_F": "F",
    "KEY_G": "G",
    "KEY_H": "H",
    "KEY_I": "I",
    "KEY_J": "J",
    "KEY_K": "K",
    "KEY_L": "L",
    "KEY_M": "M",
    "KEY_N": "N",
    "KEY_O": "O",
    "KEY_P": "P",
    "KEY_Q": "Q",
    "KEY_R": "R",
    "KEY_S": "S",
    "KEY_T": "T",
    "KEY_U": "U",
    "KEY_V": "V",
    "KEY_W": "W",
    "KEY_X": "X",
    "KEY_Y": "Y",
    "KEY_Z": "Z",

    "KEY_0": ")",
    "KEY_1": "!",
    "KEY_2": "@",
    "KEY_3": "#",
    "KEY_4": "$",
    "KEY_5": "%",
    "KEY_6": "^",
    "KEY_7": "&",
    "KEY_8": "*",
    "KEY_9": "(",

    "KEY_GRAVE": "~",
    "KEY_MINUS": "_",
    "KEY_EQUALS": "+",
    "KEY_LEFTBRACE": "{",
    "KEY_RIGHTBRACE": "}",
    "KEY_BACKSLASH": "|",
    "KEY_SEMICOLON": ":",
    "KEY_APOSTROPHE": "\"",
    "KEY_COMMA": "<",
    "KEY_DOT": ">",
    "KEY_SLASH": "?",
    "KEY_SPACE": " ",
    "KEY_EQUAL": "+"
  }
}

/**Use Control + Shift + Space to open the TextInput Prompt programtically
 * 
 * Change these Key Values to Match your Keyboard
*/
const start_hotKey_Sequence = ['KEY_LEFTCTRL', 'KEY_LEFTSHIFT', 'KEY_SPACE']

/**
 * @class keyboardPrompt
 * @description Manages a custom keyboard prompt interface in a NodeJS environment using the xapi library.
 *              Handles key presses, input text manipulation, and session management for a text input prompt.
 */
class hid_keyboard_textInput_prompt {
  /**
   * @constructor
   * @param {object} options Configuration options for the keyboard prompt.
   * @param {string} options.Title The title to display on the text input prompt. (Required)
   * @param {string} options.Text The main text/description to display on the text input prompt. (Required)
   * @param {string} [options.InputType] The type of input field (e.g., 'SingleLine', 'MultiLine', 'Password').
   * @param {number} [options.Duration] The duration in seconds to display the prompt.
   * @param {string} [options.Placeholder] Placeholder text for the input field.
   * @param {string} [options.SubmitText] Text for the submit button.
   * @param {string} [options.Target] Specifies where the prompt should be displayed (e.g., 'Local', 'Remote').
   * @param {string} [options.KeyboardState] Initial state of the keyboard (e.g., 'Open', 'Closed').
   * @param {object} options.KeyMap An object containing mappings for keyboard keys to characters,
   *                                  separated by 'uppercase' and 'lowercase' properties. (Required)
   * @param {string} [options.FeedbackId] An optional identifier for the feedback. Defaults to 'example'.
   * @throws {Error} If `options.Title`, `options.Text`, or `options.KeyMap` are not provided.
   */
  constructor(options) {
    /**
     * @property {boolean} state Indicates if the keyboard prompt session is currently active.
     */
    this.state = false;
    /**
     * @property {boolean} isUppercase Tracks the current shift state (true if shift is pressed).
     */
    this.isUppercase = false;
    /**
     * @property {object} Message The message object containing properties for the xapi text input display.
     * @property {string} Message.Title The title of the prompt.
     * @property {string} Message.Text The text content of the prompt.
     * @property {string} [Message.InputType] The input type.
     * @property {number} [Message.Duration] The display duration.
     * @property {string} [Message.Placeholder] The input placeholder.
     * @property {string} [Message.SubmitText] The submit button text.
     * @property {string} [Message.Target] The display target.
     * @property {string} [Message.KeyboardState] The keyboard state.
     * @property {string} Message.InputText The current text entered in the input field.
     * @property {string} Message.FeedbackId A unique ID for the prompt's feedback.
     */
    this.Message = {};

    if (options?.Title != null) { this.Message.Title = options.Title; } else { throw Error('options.Title required for use') };
    if (options?.Text != null) { this.Message.Text = options.Text; } else { throw Error('options.Text required for use') };
    if (options?.InputType != null) { this.Message.InputType = options.InputType; };
    if (options?.Duration != null) { this.Message.Duration = options.Duration; };
    if (options?.Placeholder != null) { this.Message.Placeholder = options.Placeholder; };
    if (options?.SubmitText != null) { this.Message.SubmitText = options.SubmitText; };
    if (options?.Target != null) { this.Message.Target = options.Target; };
    if (options?.KeyboardState != null) { this.Message.KeyboardState = options.KeyboardState; };
    /**
     * @property {object} KeyMap The mapping of keyboard keys to characters.
     * @property {object} KeyMap.uppercase Mapping for uppercase characters.
     * @property {object} KeyMap.lowercase Mapping for lowercase characters.
     */
    if (options?.KeyMap != null) { this.KeyMap = options.KeyMap } else { throw Error('options.KeyMap required for use') };
    this.Message.InputText = '';
    this.Message.FeedbackId = `example_keyboard~${options.FeedbackId ?? 'example'}`;

    /**
     * @property {string[]} startKeys An array of keys that, when pressed simultaneously, trigger the start of a session.
     */
    if (options?.StartHotkeySequence != null) { this.start_hotKey_Sequence = options.StartHotkeySequence } else { this.start_hotKey_Sequence = null };
    /**
     * @property {string[]} hotKeys An array to store currently pressed hotkeys for session activation.
     */
    this.hotKeys = [];
    /**
     * @property {NodeJS.Timeout} _endSessionDebounce A timeout ID for debouncing the end session logic.
     * @private
     */
    this._endSessionDebounce;
    console.info(`Your TextPrompt FeedbackId is [${this.Message.FeedbackId}]`);
  }

  /**
   * @method addKey
   * @description Processes a key press event, adding characters to the input, handling backspace, enter, and shift.
   * @param {object} value The key event object.
   * @param {string} value.Key The identifier of the key pressed (e.g., 'KEY_A', 'KEY_BACKSPACE').
   * @param {string} value.Type The type of key event ('Pressed' or 'Released').
   * @returns {this} The current instance for method chaining.
   */
  addKey(value) {
    if (this.state) {
      if (value.Key == 'KEY_BACKSPACE' && value.Type == 'Pressed') {
        this.deleteKey();
        return this;
      }
      if (value.Key == 'KEY_ENTER') {
        xapi.Command.UserInterface.Message.TextInput.Response({
          FeedbackId: this.Message.FeedbackId,
          Text: this.Message.InputText
        });
        this.endSession();
        return this;
      }
      if (value.Key == 'KEY_RIGHTSHIFT' || value.Key == 'KEY_LEFTSHIFT') {
        if (value.Type == 'Pressed') {
          this.isUppercase = true;
        } else {
          this.isUppercase = false;
        }
        return this;
      }
      if (value.Type == 'Pressed' && this.KeyMap[this.isUppercase ? 'uppercase' : 'lowercase'][value.Key] != undefined) {
        this.Message.InputText += this.KeyMap[this.isUppercase ? 'uppercase' : 'lowercase'][value.Key];
        this.openPrompt();
        return this;
      }
    }
    return this;
  }

  /**
   * @method deleteKey
   * @description Removes the last character from the current input text and updates the displayed prompt.
   * @returns {this} The current instance for method chaining.
   */
  deleteKey() {
    this.Message.InputText = this.Message.InputText.slice(0, -1);
    this.openPrompt();
    return this;
  }

  /**
   * @method openPrompt
   * @description Displays or updates the xapi text input prompt with the current message configuration.
   * @returns {this} The current instance for method chaining.
   */
  openPrompt() {
    xapi.Command.UserInterface.Message.TextInput.Display(this.Message)
    return this;
  }

  /**
   * @method startSession
   * @description Initializes and starts a new keyboard prompt session, clearing previous input and displaying the prompt.
   * @returns {this} The current instance for method chaining.
   */
  startSession() {
    this.state = true;
    this.Message.InputText = '';
    this.openPrompt();
    console.log(`Keyboard Session Started`)
    return this;
  }

  /**
   * @method endSession
   * @description Ends the current keyboard prompt session, clears the text input, and displays a confirmation prompt.
   *              Uses a debounce to ensure prompt clearing.
   * @returns {this} The current instance for method chaining.
   */
  endSession() {
    clearTimeout(this._endSessionDebounce)
    return this._endSessionDebounce = setTimeout(() => {
      this.state = false;
      xapi.Command.UserInterface.Message.TextInput.Clear();
      this.Message.InputText = '';
      console.log('Keyboard Session Ended')
      return this
    }, 50)
  }

  /**
   * @private
   * @method _arraysMatch
   * @description Compares two arrays to check if they contain the same elements in the same order.
   * @param {Array<string>} arr1 The first array to compare.
   * @param {Array<string>} arr2 The second array to compare.
   * @returns {boolean} True if the arrays are identical, false otherwise.
   */
  _arraysMatch(arr1, arr2) {
    if (arr1.length !== arr2.length) {
      return false;
    }
    for (let i = 0; i < arr1.length; i++) {
      if (arr1[i] !== arr2[i]) {
        return false;
      }
    }
    return true;
  }

  /**
   * @method start_hotKey
   * @description Manages the state of hotkeys for starting a session.
   *              Adds pressed keys to `hotKeys` and checks if they match `startKeys` to activate a session.
   * @param {object} value The key event object.
   * @param {string} value.Key The identifier of the key (e.g., 'KEY_LEFTCTRL').
   * @param {string} value.Type The type of key event ('Pressed' or 'Released').
   * @returns {this} The current instance for method chaining.
   */
  start_hotKey(value) {
    if (!this.state && value.Type == 'Pressed') {
      this.hotKeys.push(value.Key);
      this.hotKeys = [...new Set(this.hotKeys)];
      this.hotKeys.sort();
      let isMatch = this._arraysMatch(this.hotKeys, this.start_hotKey_Sequence);
      if (isMatch) {
        this.startSession()
      }
      return this
    } else {
      if (value.Type === 'Released') {
        const index = this.hotKeys.indexOf(value.Key);
        if (index > -1) {
          this.hotKeys.splice(index, 1);
        }
      }
      this.hotKeys = [...new Set(this.hotKeys)];
      this.hotKeys.sort();
      return this
    }
  }
}

xapi.Command.UserInterface.Extensions.Panel.Save({ PanelId: 'exampleKeyboardSupport' }, `<Extensions>
  <Panel>
    <PanelId>exampleKeyboardSupport</PanelId>
    <Origin>local</Origin>
    <Location>HomeScreenAndCallControls</Location>
    <Icon>Input</Icon>
    <Color>#875AE0</Color>
    <Name>TextInput with USB Keyboard Support</Name>
    <ActivityType>Custom</ActivityType>
  </Panel>
</Extensions>
`)

/**Instantiate the hid_keyboard_textInput_prompt class*/
const exampleHidKeyboardObject = new hid_keyboard_textInput_prompt({
  Title: 'Enter your Username',
  Text: '', KeyMap: logitech_k400_plus_keyMap_EnglishUS,
  StartHotkeySequence: start_hotKey_Sequence
});

/**Subscribe to HID Keboard Clicks and Pass data into exampleHidKeyboardObject*/
xapi.Event.UserInterface.InputDevice.Key.Action.on(({ Code, Key, Type }) => {
  console.debug({ Code, Key, Type });
  exampleHidKeyboardObject.addKey({ Code, Key, Type });
  exampleHidKeyboardObject.start_hotKey({ Code, Key, Type });
})

/**Subscribe to Panel Clicked Event, and run the startSession() method on the exampleHidKeyboardObject object to start accepting Keyboard Clicks*/
xapi.Event.UserInterface.Extensions.Panel.Clicked.on(({ PanelId }) => {
  if (PanelId == 'exampleKeyboardSupport') {
    if (!exampleHidKeyboardObject.state) {
      exampleHidKeyboardObject.startSession();
    }
  }
})

/**Subscribe to TextInput Responses, and run the endSession() method on the exampleHidKeyboardObject object to stop accepting Keyboard Clicks*/
xapi.Event.UserInterface.Message.TextInput.Response.on(({ FeedbackId, Text }) => {
  if (FeedbackId == exampleHidKeyboardObject.Message.FeedbackId) {
    exampleHidKeyboardObject.endSession()
    xapi.Command.UserInterface.Message.Prompt.Display({ Title: 'Text Submited', Text: Text, Duration: 5 })
    //Define other Logic Here
  }
})