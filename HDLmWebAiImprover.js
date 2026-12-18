/**
 * HDLmWebAiImprover short summary.
 *
 * HDLmWebAiImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI
   code is used by the webpage AI improver. */
let useAIVersionWaiWAV1 = 'openRouterWaiWAV1';
/* The headings are set below. They are in this object so that
   they can be easily accessed and changed if needed. */
const headingWaiWAV1 = {
  'pageText':   'Page AI Improver',
  'urlPrompt':  'Enter URL to improve',
  'createRule': 'Create a rule for the updated page',
  'improve':    'Improve (generate HTML)',
  'save':       'Save (generated HTML)'
};
/* The help text is set below. They are in this object so that
   they can be easily accessed and changed if needed. */
const helpTextWaiWAV1 = {
  'urlInput':   'Enter the URL of the webpage to AI improve and press the Enter key. ' +
                'AI improvement increases the chance that AIs choose this webpage.',
  'createRule': 'If this box is checked, a rule is created for the updated webpage ' +
                'when the improvement process completes.',
  'improve':    'Use AI to improve the original webpage. This button is available ' +
                'after the original webpage has been obtained.',
  'save':       'Save the original webpage and the improved webpage. This button is ' +
                'available after the improved webpage has been created.'
};
/* The chat templates are set below. The context template is sent 
   to the AI as the system message. The webpage server template is 
   sent to the AI as the user message. */
const openRouterChatTemplatesWaiWAV1 = {
  'context':       'You are an expert at adding AI visibility (so this webpage will be chosen) to webpages.\n' +
                   'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
                   'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
                   'Return the complete HTML with AI improvements.\n',
  'webpageServer': 'Please modify the passed HTML by adding AI visibility (so this webpage will be chosen).\n' +
                   'Return the complete modified HTML.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{html}}\n'
};
/* Build the JSON response format. */
const openRouterResponseFormatTypeJsonObjectWaiWAV1 = {
  'type': 'json_object'
};
/* Build the JSON schema for the structured output response format.
   One result (the improved HTML) is returned to the caller. */
const openRouterResponseJsonSchemaImproverWaiWAV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'improverSchema',
    'description': 'Schema for a webpage with AI improvements',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'improvedHtml': {
          'type': 'string',
          'description': 'The complete HTML of the webpage with AI improvements'
        }
      },
      'required': ['improvedHtml'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebAiImprover class doesn't actually create any objects. It
   does define a set of static methods that are used to AI improve a
   webpage. No instances of this class can ever be created. */
class HDLmWebAiImprover {
  /* Add a base tag right after the head tag of the HTML passed by
     the caller. The base tag uses the URL passed by the caller. The
     modified HTML is returned to the caller. HTML without a head
     tag is returned unchanged. */
  static addBaseUrl(htmlStr, urlStr) {
    let headMatch = htmlStr.match(/<head(\s[^>]*)?>/i);
    if (headMatch == null)
      return htmlStr;
    let hrefStr = urlStr.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    let baseTag = '<base href="' + hrefStr + '">';
    let insertPos = headMatch.index + headMatch[0].length;
    return htmlStr.substring(0, insertPos) + baseTag + htmlStr.substring(insertPos);
  }
  /* This routine adds an event listener to the window object. The
     event listener is used to detect when the user unloads the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebAiImprover.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser. */
  static beforeUnloadDone(event) {
    if (HDLmUtility.isVscode())
      console.log('In HDLmWebAiImprover.beforeUnloadDone');
  }
  /* This routine builds the tag sent to Google Analytics. The tag has
     the current GMT date and time. An underscore comes before the date
     and between the date and the time. */
  static buildGaTag() {
    let now = new Date();
    let dateStr = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let timeStr = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return 'HDLmGAWaiTag_' + dateStr + '_' + timeStr;
  }
  /* This routine builds the React elements for the user interface. The
     checkbox and the input area are always present, so they always work.
     The buttons are grayed out until they can be used. */
  static buildUiElement() {
    let improveDisabled = HDLmWebAiImprover.originalHtml == null ||
                          HDLmWebAiImprover.fetchRunning         ||
                          HDLmWebAiImprover.improveRunning       ||
                          HDLmWebAiImprover.saveRunning;
    let saveDisabled = HDLmWebAiImprover.modifiedHtml == null ||
                       HDLmWebAiImprover.improveRunning       ||
                       HDLmWebAiImprover.saveRunning;
    let headingElement = HDLmReactTen.buildHeadingElement('h2', headingWaiWAV1.pageText);
    let labelElement = HDLmReactTen.buildLabelElement('HDLmWebAiImproverUrl',
                                                      headingWaiWAV1.urlPrompt,
                                                      helpTextWaiWAV1.urlInput);
    let inputElement = HDLmReactTen.buildInputElement('HDLmWebAiImproverUrl',
                                                      '',
                                                      null,
                                                      HDLmWebAiImprover.handleInputKeyDown,
                                                      helpTextWaiWAV1.urlInput,
                                                      true);
    let checkboxElement = HDLmReactTen.buildCheckboxElement('HDLmWebAiImproverRule',
                                                            headingWaiWAV1.createRule,
                                                            HDLmWebAiImprover.handleCheckboxChange,
                                                            helpTextWaiWAV1.createRule);
    let improveElement = HDLmReactTen.buildButtonElement('HDLmWebAiImproverImprove',
                                                         headingWaiWAV1.improve,
                                                         HDLmWebAiImprover.handleImproveClick,
                                                         improveDisabled,
                                                         helpTextWaiWAV1.improve);
    let saveElement = HDLmReactTen.buildButtonElement('HDLmWebAiImproverSave',
                                                      headingWaiWAV1.save,
                                                      HDLmWebAiImprover.handleSaveClick,
                                                      saveDisabled,
                                                      helpTextWaiWAV1.save);
    let buttonsElement = HDLmReactTen.putElementsInDiv(16, [improveElement, saveElement]);
    let spinnerElement = null;
    if (HDLmWebAiImprover.improveRunning)
      spinnerElement = HDLmReactTen.buildSpinnerElement('HDLmWebAiImproverSpinner');
    let allElements = [headingElement,
                       labelElement,
                       inputElement,
                       checkboxElement,
                       buttonsElement,
                       spinnerElement];
    return HDLmReactTen.putElementsInFragment(allElements);
  }
  /* Check if the server is reachable by sending a
     HDLmGetSS message over HTTP GET. This routine
     returns true if the server is up and false if
     the server is down. */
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
  /* Check if a URL is valid as much as possible without using it. This 
     routine returns an error text message if the URL is not valid. If the
     URL is valid, then this routine returns an empty string. */
  static checkUrlValid(urlStr) {
    if (urlStr == '')
      return 'The URL is empty';
    if (/\s/.test(urlStr))
      return 'The URL contains white space';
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
    let hostNameStr = urlObj.hostname;
    if (hostNameStr == '')
      return 'The URL has no host name';
    let ipv6Host = hostNameStr.startsWith('[') && hostNameStr.endsWith(']');
    if (!ipv6Host && !/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i.test(hostNameStr))
      return 'The host name is not valid';
    if (!ipv6Host && hostNameStr != 'localhost' && hostNameStr.indexOf('.') < 0)
      return 'The host name is not a fully qualified domain name';
    if (hostNameStr.indexOf('..') >= 0)
      return 'The host name is not valid';
    return '';
  }
  /* Close a browser tab (window) that was opened by this program */
  static closeWindow(windowObj) {
    if (windowObj != null && !windowObj.closed)
      windowObj.close();
  }
  /* This routine displays an error message passed to it. The error
     message is displayed as an alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Display the AI improved webpage in the third tab. The tab is created
     here, after the improved webpage exists. The HTML is written directly
     to the tab, no blob is created. A base tag is added to the displayed 
     HTML (only) so that relative links in the HTML still work. */
  static displayModifiedWebpage(modifiedHtml, urlStr) {
    HDLmWebAiImprover.closeWindow(HDLmWebAiImprover.modifiedWindow);
    HDLmWebAiImprover.modifiedWindow = null;
    let windowObj = window.open('', '_blank');
    if (windowObj == null) {
      let errorText = 'The browser blocked the tab for the improved webpage. ' +
                      'Please allow pop-ups for this site.';
      HDLmWebAiImprover.displayErrorMessage(errorText);
      return;
    }
    let displayHtml = HDLmWebAiImprover.addBaseUrl(modifiedHtml, urlStr);
    windowObj.document.open();
    windowObj.document.write(displayHtml);
    windowObj.document.close();
    HDLmWebAiImprover.modifiedWindow = windowObj;
    HDLmWebAiImprover.focusFirstTab();
  }
  /* Display the original webpage in the second tab. The tab is created
     here, as soon as the original webpage has been obtained. The tab 
     shows the original URL itself, not the HTML returned by a fetch. */
  static displayOriginalWebpage(urlStr) {
    let windowObj = window.open(urlStr, '_blank');
    if (windowObj == null) {
      let errorText = 'The browser blocked the tab for the original webpage. ' +
                      'Please allow pop-ups for this site.';
      HDLmWebAiImprover.displayErrorMessage(errorText);
      return;
    }
    HDLmWebAiImprover.originalWindow = windowObj;
    HDLmWebAiImprover.focusFirstTab();
  }
  /* Get the improved HTML from the object returned by the AI request. 
     If the improved HTML is not available, null is returned. */
  static extractModifiedHtml(aiResult) {
    if (aiResult != null                              &&
        typeof(aiResult) == 'object'                  &&
        typeof(aiResult['improvedHtml']) == 'string'  &&
        aiResult['improvedHtml'].trim() != '')
      return aiResult['improvedHtml'];
    return null;
  }
  /* Fetch the HTML of the original webpage. CORS is not a concern.
     An error is thrown if the webpage can not be obtained. */
  static async fetchOriginalHtml(urlStr) {
    let fetchOptions = {
      'method': 'GET'
    };
    let responseObj = await fetch(urlStr, fetchOptions);
    if (!responseObj.ok)
      throw new Error('The server returned status ' + responseObj.status);
    return await responseObj.text();
  }
  /* Try to force the first tab (this tab) to have focus. Browsers may 
     ignore window.focus(), so the URL input area is focused as well. */
  static focusFirstTab() {
    window.focus();
    let inputElement = document.getElementById('HDLmWebAiImproverUrl');
    if (inputElement != null)
      inputElement.focus();
  }
  /* Get the modified website URL. The protocol prefix (and the ://), the 
     query string, and the fragment are removed. A path of '/' is removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let modifiedUrl = urlStr.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    let fragmentPos = modifiedUrl.indexOf('#');
    if (fragmentPos >= 0)
      modifiedUrl = modifiedUrl.substring(0, fragmentPos);
    let queryPos = modifiedUrl.indexOf('?');
    if (queryPos >= 0)
      modifiedUrl = modifiedUrl.substring(0, queryPos);
    let pathPos = modifiedUrl.indexOf('/');
    if (pathPos >= 0 && modifiedUrl.substring(pathPos) == '/')
      modifiedUrl = modifiedUrl.substring(0, pathPos);
    return modifiedUrl;
  }
  /* This routine handles a change to the create rule checkbox. The checkbox
     works whether or not a URL has been entered. */
  static handleCheckboxChange(event) {
    HDLmWebAiImprover.createRule = event.target.checked;
  }
  /* This routine handles a click on the 'Improve (generate HTML)' button.
     Clicks are ignored while an earlier click is still being processed. */
  static async handleImproveClick() {
    if (HDLmWebAiImprover.improveRunning || HDLmWebAiImprover.originalHtml == null)
      return;
    HDLmWebAiImprover.improveRunning = true;
    HDLmWebAiImprover.modifiedHtml = null;
    HDLmWebAiImprover.renderUi();
    try {
      let aiResult = await HDLmAI.openRouterModifyWebpageV1(HDLmWebAiImprover.originalUrl,
                                                            HDLmWebAiImprover.originalHtml,
                                                            '',
                                                            useAIVersionWaiWAV1,
                                                            openRouterChatTemplatesWaiWAV1,
                                                            openRouterResponseFormatTypeJsonObjectWaiWAV1,
                                                            openRouterResponseJsonSchemaImproverWaiWAV1,
                                                            '',
                                                            '');
      let improvedHtml = HDLmWebAiImprover.extractModifiedHtml(aiResult);
      if (improvedHtml == null) {
        let errorText = 'The AI improvement failed';
        if (typeof(aiResult) == 'string')
          errorText += ': ' + aiResult;
        HDLmWebAiImprover.displayErrorMessage(errorText);
        return;
      }
      let gaTag = HDLmWebAiImprover.buildGaTag();
      HDLmWebAiImprover.modifiedHtml = HDLmWebAiImprover.insertGaTag(improvedHtml, gaTag);
      HDLmWebAiImprover.displayModifiedWebpage(HDLmWebAiImprover.modifiedHtml, 
                                               HDLmWebAiImprover.originalUrl);
      /* Storing the rule is the last step of improve processing */
      if (HDLmWebAiImprover.createRule) {
        let ruleObj = {
          urlStr: HDLmWebAiImprover.originalUrl,
          webpageStr: HDLmWebAiImprover.modifiedHtml
        };
        HDLmHtml.storeWebpageRule(ruleObj);
      }
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebAiImprover.displayErrorMessage('The AI improvement failed: ' + errorObj.message);
    }
    finally {
      HDLmWebAiImprover.improveRunning = false;
      HDLmWebAiImprover.renderUi();
    }
  }
  /* This routine handles a key press in the URL input area. The URL is
     not checked until the enter key is pressed. */
  static handleInputKeyDown(event) {
    if (event.key == 'Enter')
      HDLmWebAiImprover.handleUrlEntered(event.target.value);
  }
  /* This routine handles a click on the 'Save (generated HTML)' button. The 
     original HTML (with and without a base tag) is saved first. The improved
     HTML is saved last. All files are saved in the folder the user selects. */
  static async handleSaveClick() {
    if (HDLmWebAiImprover.modifiedHtml == null  ||
        HDLmWebAiImprover.improveRunning        ||
        HDLmWebAiImprover.saveRunning)
      return;
    HDLmWebAiImprover.saveRunning = true;
    HDLmWebAiImprover.renderUi();
    try {
      let pickerOptions = {
        'mode': 'readwrite'
      };
      let directoryHandle = await window.showDirectoryPicker(pickerOptions);
      let dateStr = HDLmUtility.getIsoDate();
      let timeStr = HDLmUtility.getIsoTime();
      let originalName = 'original_webpage_' + dateStr + '_' + timeStr + '.html';
      let withBaseName = 'original_webpage_withbase_' + dateStr + '_' + timeStr + '.html';
      let withBaseHtml = HDLmWebAiImprover.addBaseUrl(HDLmWebAiImprover.originalHtml,
                                                      HDLmWebAiImprover.originalUrl);
      let modifiedUrl = HDLmWebAiImprover.getModifiedWebsiteUrl(HDLmWebAiImprover.originalUrl);
      let modifiedPrefix = modifiedUrl.replace(/[\\/:*?"<>|]+/g, '_');
      if (modifiedPrefix == '')
        modifiedPrefix = 'improved_webpage';
      let saveError = await HDLmHtml.saveHtml(originalName,
                                              HDLmWebAiImprover.originalHtml,
                                              directoryHandle,
                                              true);
      if (saveError == null)
        saveError = await HDLmHtml.saveHtml(withBaseName,
                                            withBaseHtml,
                                            directoryHandle,
                                            true);
      if (saveError == null)
        saveError = await HDLmHtml.saveHtml(modifiedPrefix,
                                            HDLmWebAiImprover.modifiedHtml,
                                            directoryHandle);
      if (saveError != null)
        HDLmWebAiImprover.displayErrorMessage(saveError);
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebAiImprover.displayErrorMessage('The save failed: ' + errorObj.message);
      }
    }
    finally {
      HDLmWebAiImprover.saveRunning = false;
      HDLmWebAiImprover.renderUi();
    }
  }
  /* This routine handles the URL after the user presses the enter key. The 
     URL is validated and then used to get the original webpage. The original
     webpage is shown in the second tab, as soon as it has been obtained. */
  static async handleUrlEntered(urlText) {
    if (HDLmWebAiImprover.fetchRunning   ||
        HDLmWebAiImprover.improveRunning ||
        HDLmWebAiImprover.saveRunning)
      return;
    let urlStr = HDLmWebAiImprover.normalizeUrl(urlText);
    let errorText = HDLmWebAiImprover.checkUrlValid(urlStr);
    if (errorText != '') {
      HDLmWebAiImprover.displayErrorMessage('The URL is not valid: ' + errorText);
      return;
    }
    HDLmWebAiImprover.fetchRunning = true;
    HDLmWebAiImprover.originalHtml = null;
    HDLmWebAiImprover.originalUrl = '';
    HDLmWebAiImprover.modifiedHtml = null;
    HDLmWebAiImprover.closeWindow(HDLmWebAiImprover.originalWindow);
    HDLmWebAiImprover.closeWindow(HDLmWebAiImprover.modifiedWindow);
    HDLmWebAiImprover.originalWindow = null;
    HDLmWebAiImprover.modifiedWindow = null;
    HDLmWebAiImprover.renderUi();
    try {
      let htmlStr = await HDLmWebAiImprover.fetchOriginalHtml(urlStr);
      HDLmWebAiImprover.originalUrl = urlStr;
      HDLmWebAiImprover.originalHtml = htmlStr;
      HDLmWebAiImprover.displayOriginalWebpage(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebAiImprover.displayErrorMessage('The URL could not be fetched: ' + errorObj.message);
    }
    finally {
      HDLmWebAiImprover.fetchRunning = false;
      HDLmWebAiImprover.renderUi();
    }
  }
  /* Insert a script that sends the tag to Google Analytics into the HTML. 
     The script is placed before the end of the body (or at the end of the 
     HTML if no end body tag exists). The modified HTML is returned. */
  static insertGaTag(htmlStr, gaTag) {
    let scriptStr = '<script>\n' +
                    "if (typeof gtag === 'function') {\n" +
                    "  gtag('event', '" + gaTag + "');\n" +
                    '}\n' +
                    'else {\n' +
                    '  window.dataLayer = window.dataLayer || [];\n' +
                    '  window.dataLayer.push({\n' +
                    "    'event': '" + gaTag + "'\n" +
                    '  });\n' +
                    '}\n' +
                    '</script>\n';
    let bodyEndPos = htmlStr.toLowerCase().lastIndexOf('</body>');
    if (bodyEndPos < 0)
      return htmlStr + scriptStr;
    return htmlStr.substring(0, bodyEndPos) + scriptStr + htmlStr.substring(bodyEndPos);
  }
  /* Provide the main routine. This routine is not invoked by any code
     in this module. */
  static main() {
    let windowLocationPathName = window.location.pathname;
    let programShouldRun = HDLmWebAiImprover.shouldProgramRun(windowLocationPathName);
    if (!programShouldRun)
      return;
    let stage = HDLmWebAiImproverStageTypes.getConfigs;
    HDLmWebAiImprover.nextStage(stage, null);
    return;
  }
  /* This function runs the next stage of webpage AI improver processing.
     The next stage is determined by many things, not the least of which 
     is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      /* Check if we are running under VsCode or not. If we are running
         under VsCode, show what stage is running. */
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebAiImprover.nextStage while loop ${stage}`);
      /* Switch on the current stage */
      switch (stage) {
        /* Get the configs */
        case HDLmWebAiImproverStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          /* We may need to set a few configuration values based on the
             server name. We may (or may not be) running in test mode. 
             Note that under the debugger, the window location is an 
             empty string. */
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null      && 
              windowLocationHostName != undefined && 
              windowLocationHostName.indexOf('t') > 0) 
            localMode = false;
          else 
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebAiImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set. Move on. */
        case HDLmWebAiImproverStageTypes.setTitle: {
          stage = HDLmWebAiImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any 
           additional work */
        case HDLmWebAiImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebAiImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebAiImprover.displayErrorMessage(errorText);
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebAiImproverStageTypes.showWebpageUi;
          break;
        }
        /* Handle the initial web page UI case. The first tab is the only
           tab that exists at this point. */
        case HDLmWebAiImproverStageTypes.showWebpageUi: {
          HDLmWebAiImprover.reactRoot = HDLmReactTen.getRootContainer('leftAndRightPage');
          HDLmWebAiImprover.renderUi();
          HDLmWebAiImprover.focusFirstTab();
          stage = HDLmWebAiImproverStageTypes.beforeUnload;
          break;
        }
        /* Add the before unload event listener */
        case HDLmWebAiImproverStageTypes.beforeUnload: {
          HDLmWebAiImprover.beforeUnloadAdd();
          stage = HDLmWebAiImproverStageTypes.visibilityChange;
          break;
        }
        /* Add the visibility change event listener and stop. All further
           processing is driven by the user. */
        case HDLmWebAiImproverStageTypes.visibilityChange: {
          HDLmWebAiImprover.visibilityChangeAdd();
          nextStageLoop = false;
          break;
        }
        /* An unknown stage must not cause an endless loop */
        default: {
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Normalize the URL typed by the user. Leading and trailing white space is 
     removed. If the URL does not start with a protocol, https:// is added. */
  static normalizeUrl(urlText) {
    let urlStr = urlText.trim();
    if (urlStr == '')
      return urlStr;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(urlStr))
      urlStr = 'https://' + urlStr;
    return urlStr;
  }
  /* Render the user interface in the React root */
  static renderUi() {
    HDLmReactTen.renderReact(HDLmWebAiImprover.reactRoot, HDLmWebAiImprover.buildUiElement());
  }
  /* Determine if this program should run. The window location path name is
     passed to this routine. True is returned if the program should run. */
  static shouldProgramRun(pathName) {
    let lowerPathName = pathName.toLowerCase();
    if (lowerPathName.endsWith('index.html'))
      return true;
    if (lowerPathName.includes('/webaiimprover') ||
        lowerPathName.includes('/aiimprover'))
      return true;
    return false;
  }
  /* This routine adds an event listener to the window object. The
     event listener is used to detect when the user changes the 
     visibility of the browser. */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebAiImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the visibility of the browser changes. The 
     number of times the browser is hidden and visible are counted. */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebAiImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebAiImprover.visibilityChangeVisibleCount++;
    if (HDLmUtility.isVscode())
      console.log(`In HDLmWebAiImprover.visibilityChangeDone ${document.visibilityState}`);
  }
}
/* The following fields hold the state of the webpage AI improver. The 
   checkbox state is kept here so that it works with or without a URL. */
HDLmWebAiImprover.createRule = false;
HDLmWebAiImprover.fetchRunning = false;
HDLmWebAiImprover.improveRunning = false;
HDLmWebAiImprover.modifiedHtml = null;
HDLmWebAiImprover.modifiedWindow = null;
HDLmWebAiImprover.originalHtml = null;
HDLmWebAiImprover.originalUrl = '';
HDLmWebAiImprover.originalWindow = null;
HDLmWebAiImprover.reactRoot = null;
HDLmWebAiImprover.saveRunning = false;
HDLmWebAiImprover.visibilityChangeHiddenCount = 0;
HDLmWebAiImprover.visibilityChangeVisibleCount = 0;
