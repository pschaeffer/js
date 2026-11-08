/**
 * HDLmWebAiiImprover short summary.
 *
 * HDLmWebAiiImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The heading text for the webpage AI improver user interface */
const headingWaiWAV1 = {
  pageText: 'Page AI Improver'
};
/* The help (rollover) text for the webpage AI improver user interface */
const helpTextWaiWAV1 = {
  url: 'Enter the URL of the webpage to improve and press the enter key. The URL is checked and the original webpage is opened in a new browser tab.',
  createRule: 'If this box is checked, a rule is created for the improved webpage when the improvement is complete.',
  improve: 'Use AI to improve the visibility of the original webpage to other AIs. The improved webpage is opened in a new browser tab.',
  saveHtml: 'Save the HTML of the improved webpage to a file.'
};
/* The version of AI used by the webpage AI improver */
const useAIVersionWaiWAV1 = 'openRouterWaiWAV1';
/* The chat templates (prompts) used by the webpage AI improver */
const openRouterChatTemplatesWaiWAV1 = {
  context: 'You are an expert at adding AI visibility (so this webpage will be chosen) to webpages.' +
           '\nCopy everything from the old HTML to the generated HTML by default unless a change is made.' +
           '\nThe copy must include CSS, links, images, and scripts, if they were present in the original HTML.' +
           '\nReturn the complete HTML with AI improvements.' +
           '\n',
  webpageServer: 'Please modify the passed HTML by adding AI visibility (so this webpage will be chosen).\n' +
                 'Return the complete modified HTML.\n' +
                 '\n' +
                 'HTML:\n' +
                 '{{html}}\n'
};
/* The JSON response format used by the webpage AI improver */
const openRouterResponseFormatTypeJsonObjectWaiWAV1 = {
  type: "json_object"
};
/* The JSON schema used by the webpage AI improver. One result 
   (the complete improved HTML) is returned to the caller. */
const openRouterResponseJsonSchemaImproverWaiWAV1 = {
  type: "json_schema",
  json_schema: {
    name: "improverSchema",
    description: "Schema for the improved webpage",
    strict: true,
    schema: {
      type: "object",
      properties: {
        improvedHtml: {
          type: "string",
          description: "The complete HTML with AI improvements"
        }
      },
      required: ["improvedHtml"],
      additionalProperties: false
    }
  }
};
/* The HDLmWebAiiImprover class is not used to create any objects.
   It contains the code that improves the AI visibility of a webpage. */
class HDLmWebAiiImprover {
  /* Build the tag that is sent to Google Analytics. The tag has the 
     current date and GMT time in it. */
  static buildGaTag() {
    let now = new Date();
    let dateStr = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let timeStr = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return 'HDLmGAWaiTag-' + dateStr + '-' + timeStr;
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
  /* Check if a URL (which must already have a protocol prefix) is
     valid. This routine returns an error text message if the URL is
     not valid. If the URL is valid, then this routine returns an
     empty string. */
  static checkUrlValid(urlStr) {
    let urlObj;
    try {
      urlObj = new URL(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'The URL is not valid: ' + errorObj.message;
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return 'The URL must start with http:// or https://';
    let hostNameStr = urlObj.hostname.toLowerCase();
    if (hostNameStr == '')
      return 'The URL does not have a host name';
    /* A host name must be localhost, an IPv6 address, or a set of 
       dot separated labels (a domain name or an IPv4 address) */
    let hostNameValid = hostNameStr == 'localhost' || hostNameStr.startsWith('[');
    if (!hostNameValid)
      hostNameValid = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(hostNameStr);
    if (!hostNameValid)
      return 'The host name in the URL is not valid: ' + hostNameStr;
    return '';
  }
  /* This routine is called when the user checks or unchecks the 
     checkbox that creates a rule for the improved webpage */
  static createRuleChange(checked) {
    HDLmWebAiiImprover.createRule = checked;
  }
  /* This routine displays an error message passed
     to it. The error message is displayed as an
     alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Fetch the original HTML from the URL passed by the caller. The
     HTML is returned. This routine throws an error if the fetch fails. */
  static async fetchOriginalHtml(urlStr) {
    let response = await fetch(urlStr);
    if (!response.ok)
      throw new Error('The server returned status ' + response.status + ' ' + response.statusText);
    let htmlStr = await response.text();
    return htmlStr;
  }
  /* Get the modified website URL. The protocol prefix (and the '://' 
     after the protocol prefix) are removed. A path of '/' is changed 
     to an empty string. The query string and the fragment are removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let modifiedUrl = urlStr.trim();
    modifiedUrl = modifiedUrl.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    let fragmentIndex = modifiedUrl.indexOf('#');
    if (fragmentIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, fragmentIndex);
    let queryIndex = modifiedUrl.indexOf('?');
    if (queryIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, queryIndex);
    let pathIndex = modifiedUrl.indexOf('/');
    if (pathIndex >= 0 && modifiedUrl.substring(pathIndex) == '/')
      modifiedUrl = modifiedUrl.substring(0, pathIndex);
    return modifiedUrl;
  }
  /* This routine improves the original webpage. It is called when the 
     user clicks the improve button. This routine returns true if the
     improved webpage was built and false if it was not. */
  static async improve() {
    let originalHtml = HDLmWebAiiImprover.originalHtml;
    let originalUrl = HDLmWebAiiImprover.originalUrl;
    if (originalHtml == null || originalUrl == '')
      return false;
    let aiResult;
    try {
      aiResult = await HDLmAI.openRouterModifyWebpageV1(originalUrl,
                                                        originalHtml,
                                                        '',
                                                        useAIVersionWaiWAV1,
                                                        openRouterChatTemplatesWaiWAV1,
                                                        openRouterResponseFormatTypeJsonObjectWaiWAV1,
                                                        openRouterResponseJsonSchemaImproverWaiWAV1,
                                                        '',
                                                        '');
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebAiiImprover.displayErrorMessage('The webpage could not be improved: ' + errorObj.message);
      return false;
    }
    if (aiResult == null || typeof(aiResult) == 'string') {
      HDLmWebAiiImprover.displayErrorMessage('The webpage could not be improved: ' + aiResult);
      return false;
    }
    let improvedHtml = aiResult['improvedHtml'];
    if (typeof(improvedHtml) != 'string' || improvedHtml == '') {
      HDLmWebAiiImprover.displayErrorMessage('The webpage could not be improved: no HTML was returned');
      return false;
    }
    let modifiedHtml = HDLmWebAiiImprover.insertGaTag(improvedHtml, HDLmWebAiiImprover.buildGaTag());
    HDLmWebAiiImprover.modifiedHtml = modifiedHtml;
    HDLmWebAiiImprover.openModifiedTab(modifiedHtml);
    /* The rule is created as the last step of improve processing */
    if (HDLmWebAiiImprover.createRule) {
      try {
        HDLmHtml.storeWebpageRule({ urlStr: originalUrl,
                                    webpageStr: modifiedHtml });
      }
      catch (errorObj) {
        console.error(errorObj);
        HDLmWebAiiImprover.displayErrorMessage('The rule could not be created: ' + errorObj.message);
      }
    }
    return true;
  }
  /* Add a script to the HTML passed by the caller. The script sends 
     a tag to Google Analytics. The script is added just before the 
     end of the body (or at the end of the HTML if there is no end of 
     the body). The changed HTML is returned. */
  static insertGaTag(htmlStr, tagStr) {
    let scriptLines = ['<script>',
                       'window.dataLayer = window.dataLayer || [];',
                       'function HDLmGAWaiGtag() {',
                       '  window.dataLayer.push(arguments);',
                       '}',
                       "HDLmGAWaiGtag('event', '" + tagStr + "');",
                       '</script>'];
    let scriptStr = '\n' + scriptLines.join('\n') + '\n';
    let bodyEndIndex = htmlStr.toLowerCase().lastIndexOf('</body>');
    if (bodyEndIndex < 0)
      return htmlStr + scriptStr;
    return htmlStr.substring(0, bodyEndIndex) + scriptStr + htmlStr.substring(bodyEndIndex);
  }
  /* Provide the main routine */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebAiiImprover.shouldProgramRun(windowLocationPathName))
      return;
    let stage = HDLmWebAiiImproverStageTypes.getConfigs;
    HDLmWebAiiImprover.nextStage(stage, null);
    return;
  }
  /* This function runs the next stage of webpage AI improver processing.
     The next stage is determined by many things, not the least of
     which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      /* Check if we are running under VsCode or not. If we are running
         under VsCode, show what stage is running. */
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebAiiImprover.nextStage while loop ${HDLmWebAiiImproverStageTypes.toString(stage)}`);
      /* Switch on the current stage */
      switch (stage) {
        /* Get the configs */
        case HDLmWebAiiImproverStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          /* Set either production mode on or off depening on what domain
             name was used to lanch this code. Note that under the debugger,
             the window location is an empty string. */
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null      &&
              windowLocationHostName != undefined &&
              windowLocationHostName.indexOf('t') > 0)
            localMode = false;
          else
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebAiiImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set */
        case HDLmWebAiiImproverStageTypes.setTitle: {
          stage = HDLmWebAiiImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebAiiImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebAiiImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebAiiImprover.displayErrorMessage(errorText);
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebAiiImproverStageTypes.showWebpageUi;
          break;
        }
        /* Handle the initial web page UI case */
        case HDLmWebAiiImproverStageTypes.showWebpageUi: {
          let appProps = { heading: headingWaiWAV1,
                           helpText: helpTextWaiWAV1,
                           onUrlEnter: HDLmWebAiiImprover.urlEnter,
                           onImprove: HDLmWebAiiImprover.improve,
                           onSaveHtml: HDLmWebAiiImprover.saveHtml,
                           onCreateRuleChange: HDLmWebAiiImprover.createRuleChange };
          /* Get where the React elements are to be placed */
          let reactRoot = HDLmReactTen.getRootContainer('leftAndRightPage');
          HDLmReactTen.renderApp(reactRoot, appProps);
          /* Force the first tab (this tab) to have focus */
          window.focus();
          stage = HDLmWebAiiImproverStageTypes.visibilityChange;
          break;
        }
        /* Wait for the user to change the visibility of the browser.
           This may happen quite soon or it may take a while. */
        case HDLmWebAiiImproverStageTypes.visibilityChange: {
          /* Add an event listener to the document object. The event
             listener is used to detect when the user changes the
             visibility of the browser. */
          HDLmWebAiiImprover.visibilityChangeAdd();
          /* Create a local promise and save a reference to the 
             resolve function */
          let visibilityChangePromise = new Promise(function (resolve) {
            HDLmWebAiiImprover.visibilityChangeResolveFunction = resolve;
          });
          /* Wait for a visibility change event */
          visibilityChangePromise.then(function (responseText) {
            console.log(responseText);
          });
          /* Terminate the next stage loop and terminate the switch */
          nextStageLoop = false;
          break;
        }
        default: {
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Convert the text typed by the user into a URL. If the text does not 
     start with a protocol prefix, then a prefix is added. An object with 
     the URL string and an error text string is returned. The error text 
     is an empty string if the URL is valid. */
  static normalizeUrl(enteredText) {
    let urlStr = enteredText.trim();
    if (urlStr == '')
      return { urlStr: '', errorText: 'Enter the URL of the webpage to improve' };
    if (/\s/.test(urlStr))
      return { urlStr: urlStr, errorText: 'The URL cannot contain spaces' };
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(urlStr))
      urlStr = 'https://' + urlStr;
    let errorText = HDLmWebAiiImprover.checkUrlValid(urlStr);
    return { urlStr: urlStr, errorText: errorText };
  }
  /* Show the improved webpage in a new browser tab. The tab is 
     created only when the improved webpage is available. The 
     HTML is written directly to the tab. */
  static openModifiedTab(modifiedHtml) {
    let thirdTab = window.open('', '_blank');
    if (thirdTab == null) {
      HDLmWebAiiImprover.displayErrorMessage('The improved webpage could not be shown in a new browser tab. Allow popups for this site and use the save button instead.');
      return;
    }
    thirdTab.document.open();
    thirdTab.document.write(modifiedHtml);
    thirdTab.document.close();
    HDLmWebAiiImprover.thirdTab = thirdTab;
  }
  /* Show the original webpage in a new browser tab. The tab shows
     what the original URL produces. An existing tab is reused. */
  static openOriginalTab(urlStr) {
    let secondTab = HDLmWebAiiImprover.secondTab;
    if (secondTab != null && !secondTab.closed)
      secondTab.location.href = urlStr;
    else
      secondTab = window.open(urlStr, '_blank');
    if (secondTab == null) {
      HDLmWebAiiImprover.displayErrorMessage('The original webpage could not be shown in a new browser tab. Allow popups for this site.');
      return;
    }
    HDLmWebAiiImprover.secondTab = secondTab;
  }
  /* Save the improved webpage. This routine is called when the user
     clicks the save button. */
  static async saveHtml() {
    let errorText = await HDLmHtml.saveHtml('improved_webpage',
                                            HDLmWebAiiImprover.modifiedHtml);
    if (errorText != null)
      HDLmWebAiiImprover.displayErrorMessage(errorText);
  }
  /* Determine if this program should run. The path name from the window 
     location is passed by the caller. This routine returns true if the 
     program should run and false if it should not. */
  static shouldProgramRun(windowLocationPathName) {
    let pathNameLower = windowLocationPathName.toLowerCase();
    if (pathNameLower.endsWith('index.html'))
      return true;
    if (pathNameLower.includes('/webaiimprover') ||
        pathNameLower.includes('/aiimprover'))
      return true;
    return false;
  }
  /* This routine is called when the user presses the enter key in the URL 
     input area. The URL is checked and the original webpage is obtained. 
     The original webpage is then shown in a new tab. If the URL is not 
     valid or the webpage cannot be obtained, the user is told and null
     is returned. Otherwise an object with the (possibly changed) URL 
     string is returned. */
  static async urlEnter(enteredText) {
    let normalResult = HDLmWebAiiImprover.normalizeUrl(enteredText);
    if (normalResult.errorText != '') {
      HDLmWebAiiImprover.displayErrorMessage(normalResult.errorText);
      return null;
    }
    let urlStr = normalResult.urlStr;
    let originalHtml;
    try {
      originalHtml = await HDLmWebAiiImprover.fetchOriginalHtml(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebAiiImprover.displayErrorMessage('The webpage could not be obtained from ' + urlStr + ': ' + errorObj.message);
      return null;
    }
    HDLmWebAiiImprover.modifiedHtml = null;
    HDLmWebAiiImprover.originalHtml = originalHtml;
    HDLmWebAiiImprover.originalUrl = urlStr;
    HDLmWebAiiImprover.openOriginalTab(urlStr);
    return { urlStr: urlStr };
  }
  /* This routine adds an event listener to the document object. The 
     event listener is used to detect when the user changes the
     visibility of the browser. */
  static visibilityChangeAdd() {
    document.addEventListener('visibilitychange', (event) => {
      HDLmWebAiiImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility of the 
     browser. The routine resolves the promise that was created before 
     the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebAiiImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebAiiImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebAiiImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebAiiImprover.visibilityChangeHiddenCount > HDLmWebAiiImprover.visibilityChangeVisibleCount &&
        HDLmWebAiiImprover.visibilityChangeResolveFunction != null)
      HDLmWebAiiImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
/* Show if a rule should be created for the improved webpage */
HDLmWebAiiImprover.createRule = false;
/* The HTML of the improved webpage (or null) */
HDLmWebAiiImprover.modifiedHtml = null;
/* The HTML obtained from the original URL (or null) */
HDLmWebAiiImprover.originalHtml = null;
/* The URL (including the protocol prefix) of the original webpage */
HDLmWebAiiImprover.originalUrl = '';
/* The second tab (shows the original webpage) and the third tab 
   (shows the improved webpage). Neither exists at the outset. */
HDLmWebAiiImprover.secondTab = null;
HDLmWebAiiImprover.thirdTab = null;
/* Visibility change counts and the resolve function */
HDLmWebAiiImprover.visibilityChangeHiddenCount = 0;
HDLmWebAiiImprover.visibilityChangeResolveFunction = null;
HDLmWebAiiImprover.visibilityChangeVisibleCount = 0;
