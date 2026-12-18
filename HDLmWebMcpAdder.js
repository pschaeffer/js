/**
 * HDLmWebMcpAdder short summary.
 *
 * HDLmWebMcpAdder description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI code
   is used by the webpage MCP adder. */
let useAIVersionWmcWMV1 = 'openRouterWmcWMV1';
/* The headings and other short texts are set below. They are in this
   object so that they can be easily accessed and changed if needed. */
const headingWmcWMV1 = {
  'addButton':    'Add (generate HTML)',
  'pageText':     'Model Context Protocol (MCP) Adder',
  'ruleCheckbox': 'Create a rule for the updated page',
  'saveButton':   'Save (generated HTML)',
  'urlPrompt':    'Enter URL to add MCP functionality'
};
/* The help text is set below. The help text is shown when the mouse
   hovers over an element. */
const helpTextWmcWMV1 = {
  'addButton':    'Add MCP functionality to the webpage. This button is available ' +
                  'after a valid URL has been entered and the webpage has been obtained.',
  'ruleCheckbox': 'If checked, a rule is created for the updated page when the ' +
                  'MCP functionality has been added.',
  'saveButton':   'Save the original webpage and the webpage with the MCP functionality ' +
                  'added. This button is available after the MCP functionality has been added.',
  'urlInput':     'Enter the URL of the webpage and press the enter key. The protocol ' +
                  '(http:// or https://) may be omitted.'
};
/* The chat templates used to add MCP functionality to a webpage */
const openRouterChatTemplatesWmcWMV1 = {
  'context':       'You are an expert at adding MCP functionality to webpages.' +
                   '\n' +
                   'Copy everything from the old HTML to the generated HTML by default unless a change is made.' +
                   '\n' +
                   'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.' +
                   '\n' +
                   'Return the complete HTML with MCP functionality.' +
                   '\n',
  'webpageServer': 'Please modify the passed HTML by adding MCP functionality.\n' +
                   'Return the complete modified HTML.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{html}}\n'
};
/* The JSON response format. This response format is passed to the
   AI code, but the JSON schema below is what controls the result. */
const openRouterResponseFormatTypeJsonObjectWmcWMV1 = {
  'type': 'json_object'
};
/* The JSON schema for the structured output of the AI code. One
   result (the modified HTML) is returned to the caller. */
const openRouterResponseJsonSchemaAdderWmcWMV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'adderSchema',
    'description': 'Schema for a webpage with MCP functionality added',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'modifiedHtml': {
          'type': 'string',
          'description': 'The complete HTML of the webpage with MCP functionality added'
        }
      },
      'required': ['modifiedHtml'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebMcpAdder class is not used to create any objects. It adds
   MCP functionality (using the imperative MCP mechanism) to a webpage.
   Three browser tabs are used. The first tab holds the user interface.
   The second tab shows the original webpage and is created when the
   original webpage has been obtained. The third tab shows the modified
   webpage and is created when the modified webpage is available. */
class HDLmWebMcpAdder {
  /* Add a base tag right after the head tag of the HTML. The modified
     HTML is returned to the caller. The HTML is returned unchanged if
     it has no head tag. */
  static addBaseUrl(htmlStr, urlStr) {
    let headMatch = htmlStr.match(/<head(\s[^>]*)?>/i);
    if (headMatch == null)
      return htmlStr;
    let hrefStr = urlStr.replace(/"/g, '&quot;');
    let baseTag = '<base href="' + hrefStr + '">';
    let insertPosition = headMatch.index + headMatch[0].length;
    return htmlStr.substring(0, insertPosition) + baseTag + htmlStr.substring(insertPosition);
  }
  /* Handle a click on the 'Add (generate HTML)' button. Clicks made while
     the first click is still being processed are ignored. Creating a rule
     (if the user wants one) is the last step. */
  static async addClicked() {
    if (HDLmWebMcpAdder.addInProgress || HDLmWebMcpAdder.fetchInProgress)
      return;
    if (HDLmWebMcpAdder.originalHtml == null)
      return;
    HDLmWebMcpAdder.addInProgress = true;
    HDLmWebMcpAdder.statusText = '';
    HDLmWebMcpAdder.renderUi();
    try {
      let aiResult = await HDLmAI.openRouterModifyWebpageV1(HDLmWebMcpAdder.originalUrl,
                                                            HDLmWebMcpAdder.originalHtml,
                                                            "",
                                                            useAIVersionWmcWMV1,
                                                            openRouterChatTemplatesWmcWMV1,
                                                            openRouterResponseFormatTypeJsonObjectWmcWMV1,
                                                            openRouterResponseJsonSchemaAdderWmcWMV1,
                                                            "",
                                                            "");
      if (aiResult == null ||
          typeof(aiResult) != 'object' ||
          typeof(aiResult['modifiedHtml']) != 'string' ||
          aiResult['modifiedHtml'] == '') {
        let errorText = 'MCP functionality could not be added';
        if (typeof(aiResult) == 'string')
          errorText += ': ' + aiResult;
        HDLmWebMcpAdder.displayErrorMessage(errorText);
        return;
      }
      let modifiedHtml = HDLmWebMcpAdder.addGoogleAnalyticsTag(aiResult['modifiedHtml']);
      HDLmWebMcpAdder.modifiedHtml = modifiedHtml;
      HDLmWebMcpAdder.modifiedHtmlWithBase = HDLmWebMcpAdder.addBaseUrl(modifiedHtml,
                                                                        HDLmWebMcpAdder.originalUrl);
      let modifiedUrl = HDLmWebMcpAdder.getModifiedWebsiteUrl(HDLmWebMcpAdder.originalUrl);
      HDLmWebMcpAdder.statusText = 'MCP functionality was added to ' + modifiedUrl;
      HDLmWebMcpAdder.openModifiedTab(HDLmWebMcpAdder.modifiedHtmlWithBase);
      if (HDLmWebMcpAdder.createRule)
        HDLmHtml.storeWebpageRule({ urlStr: HDLmWebMcpAdder.originalUrl, webpageStr: modifiedHtml });
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebMcpAdder.displayErrorMessage('MCP functionality could not be added: ' + errorObj.message);
    }
    finally {
      HDLmWebMcpAdder.addInProgress = false;
      HDLmWebMcpAdder.renderUi();
    }
  }
  /* Add a script, right after the head tag of the HTML, that sends a tag
     to Google Analytics. The modified HTML is returned to the caller. */
  static addGoogleAnalyticsTag(htmlStr) {
    let headMatch = htmlStr.match(/<head(\s[^>]*)?>/i);
    if (headMatch == null)
      return htmlStr;
    let tagValue = 'HDLmGAWmcTag' + HDLmWebMcpAdder.getGmtStamp();
    let scriptStr = '<script>\n' +
                    'window.dataLayer = window.dataLayer || [];\n' +
                    'window.gtag = window.gtag || function () {\n' +
                    '  window.dataLayer.push(arguments);\n' +
                    '};\n' +
                    'window.gtag("event", "' + tagValue + '", {\n' +
                    '  "event_category": "HDLmGAWmcTag",\n' +
                    '  "event_label": "' + tagValue + '"\n' +
                    '});\n' +
                    '</script>';
    let insertPosition = headMatch.index + headMatch[0].length;
    return htmlStr.substring(0, insertPosition) + scriptStr + htmlStr.substring(insertPosition);
  }
  /* Add a protocol prefix to a URL, if the URL does not have one */
  static addProtocolIfNeeded(urlStr) {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(urlStr))
      return urlStr;
    return 'https://' + urlStr;
  }
  /* Add an event listener to the window object. The event listener
     is used to detect when the user closes the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebMcpAdder.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser. It 
     resolves the promise that was created before the user unloaded
     the browser. */
  static beforeUnloadDone(event) {
    HDLmWebMcpAdder.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build the React elements of the user interface. The URL prompt is
     on top of the URL input area. The checkbox follows the URL input
     area. The buttons are spaced down from the checkbox. */
  static buildUiElement() {
    let busy = HDLmWebMcpAdder.addInProgress || HDLmWebMcpAdder.fetchInProgress || HDLmWebMcpAdder.saveInProgress;
    let addDisabled = HDLmWebMcpAdder.originalHtml == null || busy;
    let saveDisabled = HDLmWebMcpAdder.modifiedHtmlWithBase == null || busy;
    let headingElement = HDLmReactNine.buildHeadingElement('h2', headingWmcWMV1.pageText);
    let labelElement = HDLmReactNine.buildLabelElement('urlInput',
                                                       headingWmcWMV1.urlPrompt,
                                                       helpTextWmcWMV1.urlInput);
    let inputElement = HDLmReactNine.buildInputElement('urlInput',
                                                       '',
                                                       null,
                                                       (event) => {
                                                         if (event.key == 'Enter')
                                                           HDLmWebMcpAdder.urlEntered(event.target.value);
                                                       },
                                                       helpTextWmcWMV1.urlInput,
                                                       true);
    let checkboxElement = HDLmReactNine.buildCheckboxElement('createRuleCheckbox',
                                                             headingWmcWMV1.ruleCheckbox,
                                                             (event) => {
                                                               HDLmWebMcpAdder.createRule = event.target.checked;
                                                             },
                                                             helpTextWmcWMV1.ruleCheckbox);
    let addElement = HDLmReactNine.buildButtonElement('addButton',
                                                      headingWmcWMV1.addButton,
                                                      () => { HDLmWebMcpAdder.addClicked(); },
                                                      addDisabled,
                                                      helpTextWmcWMV1.addButton);
    let saveElement = HDLmReactNine.buildButtonElement('saveButton',
                                                       headingWmcWMV1.saveButton,
                                                       () => { HDLmWebMcpAdder.saveClicked(); },
                                                       saveDisabled,
                                                       helpTextWmcWMV1.saveButton);
    let buttonsElement = HDLmReactNine.putElementsInDiv(16, [addElement, saveElement]);
    let elements = [headingElement, labelElement, inputElement, checkboxElement, buttonsElement];
    if (busy)
      elements.push(HDLmReactNine.buildSpinnerElement('spinner'));
    if (HDLmWebMcpAdder.statusText != '')
      elements.push(HDLmReactNine.buildTextElement('div', { 'style': { 'marginTop': '16px' } }, HDLmWebMcpAdder.statusText));
    return HDLmReactNine.putElementsInFragment(elements);
  }
  /* Check if the server is up. The server-status message is sent to
     the server using an HTTPS GET. This routine returns true if the
     server is up and false if the server is down. */
  static async checkServerStatus() {
    let requestAJAXAsyncTrue = true;
    let requestType = 'URL';
    let serverName = HDLmConfigInfo.getServerName();
    let serverGetSSStr = HDLmDefines.getString('HDLMGETSSVALUE');
    let urlStr = 'https://' + serverName + '/' + serverGetSSStr;
    let userid = '';
    let password = '';
    let httpType = 'get';
    let extraInfo = '';
    try {
      await HDLmAJAX.runAJAX(requestType,
                             requestAJAXAsyncTrue,
                             urlStr,
                             userid,
                             password,
                             httpType,
                             extraInfo);
      return true;
    }
    catch (errorObj) {
      console.error(errorObj);
      return false;
    }
  }
  /* Check if a URL is valid as much as possible. This routine returns an 
     error text message if the URL is not valid. If the URL is valid, then
     this routine returns an empty string. */
  static checkUrlValid(urlStr) {
    if (/\s/.test(urlStr))
      return 'The URL contains a space or other white space';
    let urlObj;
    try {
      urlObj = new URL(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return errorObj.message;
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return 'The URL protocol must be http or https';
    let hostName = urlObj.hostname;
    if (hostName == '')
      return 'The URL does not have a host name';
    if (hostName.indexOf('.') < 0 && hostName != 'localhost' && !hostName.startsWith('['))
      return 'The URL host name is not valid';
    if (hostName.startsWith('.') || hostName.indexOf('..') >= 0)
      return 'The URL host name is not valid';
    return '';
  }
  /* Display an error message to the user */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Get the HTML of a webpage. There is no need to worry about CORS. An error is
     thrown if the webpage can not be obtained. */
  static async fetchOriginalHtml(urlStr) {
    let response = await fetch(urlStr);
    if (!response.ok)
      throw new Error('The server returned status ' + response.status);
    return await response.text();
  }
  /* Get the current date and GMT time, each without separators, as a string
     in the format _YYYYMMDD_HHMMSS */
  static getGmtStamp() {
    let now = new Date();
    let dateStr = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let timeStr = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return '_' + dateStr + '_' + timeStr;
  }
  /* Get the modified website URL. The protocol (and the :// after it), the 
     query string, and the fragment are removed. A path of / is removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let modifiedUrl = urlStr.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
    modifiedUrl = modifiedUrl.split('#')[0];
    modifiedUrl = modifiedUrl.split('?')[0];
    modifiedUrl = modifiedUrl.replace(/^([^/]*)\/$/, '$1');
    return modifiedUrl;
  }
  /* Provide the main routine */
  static main() {
    let windowLocationPathName = window.location.pathname;
    let runProgram = HDLmWebMcpAdder.shouldProgramRun(windowLocationPathName);
    if (!runProgram)
      return;
    let stage = HDLmWebMcpAdderStageTypes.getConfigs;
    HDLmWebMcpAdder.nextStage(stage, null);
  }
  /* This function runs the next stage of webpage MCP adder processing. 
     The next stage is determined by the stage that is running. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      /* If we are running under VsCode, show what stage is running */
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebMcpAdder.nextStage while loop ${stage}`);
      switch (stage) {
        /* Get the configs */
        case HDLmWebMcpAdderStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          /* We may (or may not) be running in test mode. Under the debugger, 
             the window location host name is an empty string. */
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null      &&
              windowLocationHostName != undefined &&
              windowLocationHostName.indexOf('t') > 0)
            localMode = false;
          else
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebMcpAdderStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set */
        case HDLmWebMcpAdderStageTypes.setTitle: {
          stage = HDLmWebMcpAdderStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any additional work */
        case HDLmWebMcpAdderStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebMcpAdder.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebMcpAdder.displayErrorMessage(errorText);
            /* Stop stage processing if the server can not be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebMcpAdderStageTypes.showWebpageUi;
          break;
        }
        /* Show the initial user interface. The first tab must have focus. */
        case HDLmWebMcpAdderStageTypes.showWebpageUi: {
          HDLmWebMcpAdder.reactRoot = HDLmReactNine.getRootContainer('leftAndRightPage');
          HDLmWebMcpAdder.renderUi();
          window.focus();
          stage = HDLmWebMcpAdderStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser */
        case HDLmWebMcpAdderStageTypes.beforeUnload: {
          HDLmWebMcpAdder.beforeUnloadAdd();
          let beforeUnloadPromise = new Promise(function (resolve, reject) {
            HDLmWebMcpAdder.beforeUnloadResolveFunction = resolve;
          });
          beforeUnloadPromise.then(function (responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          });
          stage = HDLmWebMcpAdderStageTypes.visibilityChange;
          break;
        }
        /* Wait for the user to change the visibility of the browser */
        case HDLmWebMcpAdderStageTypes.visibilityChange: {
          HDLmWebMcpAdder.visibilityChangeAdd();
          let visibilityChangePromise = new Promise(function (resolve, reject) {
            HDLmWebMcpAdder.visibilityChangeResolveFunction = resolve;
          });
          visibilityChangePromise.then(function (responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          });
          /* Terminate the next stage loop and terminate the switch */
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Show the modified webpage in the third tab. The tab is created
     here, using window.open, and the HTML is written directly to it. */
  static openModifiedTab(htmlStr) {
    if (HDLmWebMcpAdder.thirdTab == null || HDLmWebMcpAdder.thirdTab.closed)
      HDLmWebMcpAdder.thirdTab = window.open('', '_blank');
    if (HDLmWebMcpAdder.thirdTab == null) {
      HDLmWebMcpAdder.displayErrorMessage('The browser blocked the tab for the modified webpage. Please allow pop-ups for this site.');
      return;
    }
    HDLmWebMcpAdder.thirdTab.document.open();
    HDLmWebMcpAdder.thirdTab.document.write(htmlStr);
    HDLmWebMcpAdder.thirdTab.document.close();
  }
  /* Show the original webpage in the second tab. The second tab shows
     what the original URL produces. */
  static openOriginalTab(urlStr) {
    if (HDLmWebMcpAdder.secondTab != null && !HDLmWebMcpAdder.secondTab.closed) {
      HDLmWebMcpAdder.secondTab.location.href = urlStr;
      return;
    }
    HDLmWebMcpAdder.secondTab = window.open(urlStr, '_blank');
    if (HDLmWebMcpAdder.secondTab == null)
      HDLmWebMcpAdder.displayErrorMessage('The browser blocked the tab for the original webpage. Please allow pop-ups for this site.');
  }
  /* Render the user interface again */
  static renderUi() {
    if (HDLmWebMcpAdder.reactRoot == null)
      return;
    HDLmReactNine.renderReact(HDLmWebMcpAdder.reactRoot, HDLmWebMcpAdder.buildUiElement());
  }
  /* Handle a click on the 'Save (generated HTML)' button. The user selects
     a folder. The original HTML is saved first. The original HTML with a 
     base tag and the modified HTML are saved after that. */
  static async saveClicked() {
    if (HDLmWebMcpAdder.addInProgress || HDLmWebMcpAdder.fetchInProgress || HDLmWebMcpAdder.saveInProgress)
      return;
    if (HDLmWebMcpAdder.modifiedHtmlWithBase == null)
      return;
    if (typeof(window.showDirectoryPicker) != 'function') {
      HDLmWebMcpAdder.displayErrorMessage('This browser can not save files to a folder');
      return;
    }
    HDLmWebMcpAdder.saveInProgress = true;
    HDLmWebMcpAdder.renderUi();
    try {
      let directoryHandle;
      try {
        directoryHandle = await window.showDirectoryPicker({ 'mode': 'readwrite' });
      }
      catch (errorObj) {
        /* The user closed the folder picker */
        if (errorObj.name != 'AbortError')
          HDLmWebMcpAdder.displayErrorMessage('The folder could not be selected: ' + errorObj.message);
        return;
      }
      let stampStr = HDLmUtility.getIsoDate() + '_' + HDLmUtility.getIsoTime();
      let originalWithBase = HDLmWebMcpAdder.addBaseUrl(HDLmWebMcpAdder.originalHtml, HDLmWebMcpAdder.originalUrl);
      let filesList = [
        ['original_webpage_' + stampStr + '.html', HDLmWebMcpAdder.originalHtml],
        ['original_webpage_withbase_' + stampStr + '.html', originalWithBase],
        ['modified_webpage_' + stampStr + '.html', HDLmWebMcpAdder.modifiedHtmlWithBase]
      ];
      for (let [fileName, fileHtml] of filesList) {
        let errorText = await HDLmHtml.saveHtml(fileName, fileHtml, directoryHandle, true);
        if (errorText != null) {
          HDLmWebMcpAdder.displayErrorMessage(errorText);
          return;
        }
      }
      HDLmWebMcpAdder.statusText = 'The webpages were saved';
    }
    finally {
      HDLmWebMcpAdder.saveInProgress = false;
      HDLmWebMcpAdder.renderUi();
    }
  }
  /* Check if the program should run. The path name of the window 
     location is passed by the caller. A boolean is returned. */
  static shouldProgramRun(pathName) {
    let pathNameLower = pathName.toLowerCase();
    if (pathNameLower.endsWith('index.html'))
      return true;
    if (pathNameLower.includes('/webmcpadder') || pathNameLower.includes('/mcpadder'))
      return true;
    return false;
  }
  /* Handle the enter key in the URL input area. The URL is validated
     and (if it is valid) used to get the original webpage. The second
     tab is created as soon as the original webpage is obtained. */
  static async urlEntered(inputText) {
    if (HDLmWebMcpAdder.addInProgress || HDLmWebMcpAdder.fetchInProgress || HDLmWebMcpAdder.saveInProgress)
      return;
    HDLmWebMcpAdder.originalHtml = null;
    HDLmWebMcpAdder.originalUrl = '';
    HDLmWebMcpAdder.modifiedHtml = null;
    HDLmWebMcpAdder.modifiedHtmlWithBase = null;
    HDLmWebMcpAdder.statusText = '';
    let trimmedText = inputText.trim();
    if (trimmedText == '') {
      HDLmWebMcpAdder.renderUi();
      HDLmWebMcpAdder.displayErrorMessage('Please enter a URL');
      return;
    }
    let urlStr = HDLmWebMcpAdder.addProtocolIfNeeded(trimmedText);
    let errorText = HDLmWebMcpAdder.checkUrlValid(urlStr);
    if (errorText != '') {
      HDLmWebMcpAdder.renderUi();
      HDLmWebMcpAdder.displayErrorMessage('The URL is not valid: ' + errorText);
      return;
    }
    HDLmWebMcpAdder.fetchInProgress = true;
    HDLmWebMcpAdder.renderUi();
    try {
      let originalHtml = await HDLmWebMcpAdder.fetchOriginalHtml(urlStr);
      HDLmWebMcpAdder.originalHtml = originalHtml;
      HDLmWebMcpAdder.originalUrl = urlStr;
      HDLmWebMcpAdder.openOriginalTab(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebMcpAdder.fetchInProgress = false;
      HDLmWebMcpAdder.renderUi();
      HDLmWebMcpAdder.displayErrorMessage('The webpage could not be obtained: ' + errorObj.message);
      return;
    }
    HDLmWebMcpAdder.fetchInProgress = false;
    HDLmWebMcpAdder.renderUi();
  }
  /* Add an event listener to the window object. The event listener
     is used to detect when the user changes the visibility of the 
     browser. */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebMcpAdder.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility of 
     the browser. The routine is used to resolve the promise that was
     created before the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebMcpAdder.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
/* The state of the webpage MCP adder is kept in the fields below */
HDLmWebMcpAdder.addInProgress = false;
HDLmWebMcpAdder.beforeUnloadResolveFunction = null;
HDLmWebMcpAdder.createRule = false;
HDLmWebMcpAdder.fetchInProgress = false;
HDLmWebMcpAdder.modifiedHtml = null;
HDLmWebMcpAdder.modifiedHtmlWithBase = null;
HDLmWebMcpAdder.originalHtml = null;
HDLmWebMcpAdder.originalUrl = '';
HDLmWebMcpAdder.reactRoot = null;
HDLmWebMcpAdder.saveInProgress = false;
HDLmWebMcpAdder.secondTab = null;
HDLmWebMcpAdder.statusText = '';
HDLmWebMcpAdder.thirdTab = null;
HDLmWebMcpAdder.visibilityChangeResolveFunction = null;
