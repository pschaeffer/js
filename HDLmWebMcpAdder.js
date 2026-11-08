/**
 * HDLmWebMcpAdder short summary.
 *
 * HDLmWebMcpAdder description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The heading for the webpage MCP adder */
const headingWmcWMV1 = {
  "pageText": 'MCP Adder'
};
/* The help text for the webpage MCP adder. The help text is
   shown when the mouse hovers over the matching UI element. */
const helpTextWmcWMV1 = {
  "add": 'Add MCP functionality to the original webpage. This button is enabled after a valid URL has been entered (and the Enter key pressed) and the original webpage has been obtained.',
  "createRule": 'Create a rule for the updated page after the MCP functionality has been added.',
  "saveHtml": 'Save the generated HTML (the webpage with MCP functionality added). This button is enabled after the generated HTML has been returned.',
  "url": 'Enter the URL of the webpage to add MCP functionality to. Press the Enter key to check the URL and get the original webpage.'
};
/* The chat templates sent to the AI for the webpage MCP adder */
const openRouterChatTemplatesWmcWMV1 = {
  "context": 'You are an expert at adding MCP functionality to webpages.\n' +
             'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
             'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
             'Return the complete HTML with MCP functionality.\n',
  "webpageServer": 'Please modify the passed HTML by adding MCP functionality.\n' +
                   'Return the complete modified HTML.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{html}}\n'
};
/* The JSON response format used to get JSON output from the AI */
const openRouterResponseFormatTypeJsonObjectWmcWMV1 = {
  type: "json_object"
};
/* The JSON schema for the structured output returned by the AI.
   One modified webpage is returned to the caller. */
const openRouterResponseJsonSchemaAdderWmcWMV1 = {
  type: "json_schema",
  json_schema: {
    name: "adderSchema",
    description: "Schema for a webpage with MCP functionality added",
    strict: true,
    schema: {
      type: "object",
      properties: {
        modifiedHtml: {
          type: "string",
          description: "The complete HTML of the webpage with MCP functionality added"
        }
      },
      required: ["modifiedHtml"],
      additionalProperties: false
    }
  }
};
/* The AI version used by the webpage MCP adder */
const useAIVersionWmcWMV1 = 'openRouterWmcWMV1';
/* The HDLmWebMcpAdder class does not create any objects. It adds MCP
   functionality to a webpage. The original webpage is obtained from a
   URL entered by the user. The AI adds the MCP functionality. The 
   modified webpage can be shown, saved, and used to create a rule. */
class HDLmWebMcpAdder {
  /* Add a Google Analytics tag to the generated HTML. The tag is sent
     when the generated HTML is loaded. The script is added to the 
     head section if the head section exists. */
  static addGoogleAnalyticsTag(htmlStr, urlStr) {
    let tagName = HDLmWebMcpAdder.buildGoogleAnalyticsTagName();
    let modifiedUrl = HDLmWebMcpAdder.getModifiedWebsiteUrl(urlStr);
    let tagNameJson = JSON.stringify(tagName).replace(/</g, '\\u003c');
    let modifiedUrlJson = JSON.stringify(modifiedUrl).replace(/</g, '\\u003c');
    let scriptStr = '<script>\n' +
                    '(function () {\n' +
                    '  var tagName = ' + tagNameJson + ';\n' +
                    '  var tagUrl = ' + modifiedUrlJson + ';\n' +
                    '  if (typeof window.gtag === \'function\') {\n' +
                    '    window.gtag(\'event\', tagName, { \'page_url\': tagUrl });\n' +
                    '  }\n' +
                    '  else {\n' +
                    '    window.dataLayer = window.dataLayer || [];\n' +
                    '    window.dataLayer.push({ \'event\': tagName, \'page_url\': tagUrl });\n' +
                    '  }\n' +
                    '})();\n' +
                    '</script>\n';
    let headMatch = /<\/head\s*>/i.exec(htmlStr);
    if (headMatch != null)
      return htmlStr.substring(0, headMatch.index) + scriptStr + htmlStr.substring(headMatch.index);
    let bodyMatch = /<body[^>]*>/i.exec(htmlStr);
    if (bodyMatch != null) {
      let bodyEnd = bodyMatch.index + bodyMatch[0].length;
      return htmlStr.substring(0, bodyEnd) + '\n' + scriptStr + htmlStr.substring(bodyEnd);
    }
    return htmlStr + '\n' + scriptStr;
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     unloads the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebMcpAdder.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser. The
     routine is used to resolve the promise that was created before
     the user unloaded the browser. */
  static beforeUnloadDone(event) {
    if (HDLmWebMcpAdder.beforeUnloadResolveFunction != null)
      HDLmWebMcpAdder.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build the name of the Google Analytics tag. The name has the text
     'HDLmGAWmcTag', the current date, and the current GMT time. Each
     part is separated by a dash. The parts of the date and time have
     no separators. */
  static buildGoogleAnalyticsTagName() {
    let now = new Date();
    let dateStr = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let timeStr = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return 'HDLmGAWmcTag' + '-' + dateStr + '-' + timeStr;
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
  /* Check if a URL is valid. This routine returns an error text 
     message if the URL is not valid. If the URL is valid, then 
     this routine returns an empty string. */
  static checkUrlValid(urlStr) {
    if (/\s/.test(urlStr))
      return 'The URL contains a blank or other white space';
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
    if (hostNameStr != 'localhost'    &&
        hostNameStr.indexOf('.') < 0  &&
        hostNameStr.indexOf(':') < 0)
      return 'The URL host name is not valid';
    if (hostNameStr.startsWith('.') || hostNameStr.endsWith('..'))
      return 'The URL host name is not valid';
    return '';
  }
  /* This routine displays an error message passed
     to it. The error message is displayed as an
     alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Get the modified website URL. The protocol prefix (and the '://'
     after it) are removed. A path of '/' is changed to an empty string.
     The query string and the fragment are removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let modifiedUrl = urlStr.trim();
    modifiedUrl = modifiedUrl.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
    let fragmentIndex = modifiedUrl.indexOf('#');
    if (fragmentIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, fragmentIndex);
    let queryIndex = modifiedUrl.indexOf('?');
    if (queryIndex >= 0)
      modifiedUrl = modifiedUrl.substring(0, queryIndex);
    let slashIndex = modifiedUrl.indexOf('/');
    if (slashIndex < 0)
      return modifiedUrl;
    let hostStr = modifiedUrl.substring(0, slashIndex);
    let pathStr = modifiedUrl.substring(slashIndex);
    if (pathStr == '/')
      pathStr = '';
    return hostStr + pathStr;
  }
  /* Provide the main routine */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebMcpAdder.shouldProgramRun(windowLocationPathName))
      return;
    let stage = HDLmWebMcpAdderStageTypes.getConfigs;
    HDLmWebMcpAdder.nextStage(stage, null);
    return;
  }
  /* This function runs the next stage of webpage MCP adder processing.
     The next stage is determined by many things, not the least of
     which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      switch (stage) {
        /* Get the configs */
        case HDLmWebMcpAdderStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          /* Set either production mode on or off depending on what domain
             name was used to launch this code. Under the debugger, the 
             window location host name is an empty string. */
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
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebMcpAdderStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebMcpAdder.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebMcpAdder.displayErrorMessage(errorText);
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebMcpAdderStageTypes.showWebpageUi;
          break;
        }
        /* Handle the initial web page UI case */
        case HDLmWebMcpAdderStageTypes.showWebpageUi: {
          let appProps = {
                           heading: headingWmcWMV1,
                           helpText: helpTextWmcWMV1,
                           onAdd: () => HDLmWebMcpAdder.onAdd(),
                           onCreateRuleChange: (checked) => HDLmWebMcpAdder.onCreateRuleChange(checked),
                           onSaveHtml: () => HDLmWebMcpAdder.onSaveHtml(),
                           onUrlEnter: (urlText) => HDLmWebMcpAdder.onUrlEnter(urlText)
                         };
          let reactRoot = HDLmReactNine.getRootContainer('leftAndRightPage');
          HDLmReactNine.renderApp(reactRoot, appProps);
          /* Force the first tab to have focus */
          window.focus();
          stage = HDLmWebMcpAdderStageTypes.visibilityChange;
          break;
        }
        /* Watch for visibility changes of the browser. This stage
           does not end stage processing. */
        case HDLmWebMcpAdderStageTypes.visibilityChange: {
          HDLmWebMcpAdder.visibilityChangeAdd();
          let visibilityChangeRejectFunction;
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function (resolve, reject) {
            visibilityChangeRejectFunction = reject;
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebMcpAdder.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
          visibilityChangePromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            console.error('Visibility change (the promise) was rejected', error);
          });
          stage = HDLmWebMcpAdderStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser. This may happen quite
           soon or it may take a while. */
        case HDLmWebMcpAdderStageTypes.beforeUnload: {
          HDLmWebMcpAdder.beforeUnloadAdd();
          let beforeUnloadRejectFunction;
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function (resolve, reject) {
            beforeUnloadRejectFunction = reject;
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebMcpAdder.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            console.error('Before unload (the promise) was rejected', error);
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
  /* Convert the URL text entered by the user into a URL string. If 
     the URL does not start with a protocol, then 'https://' is added. */
  static normalizeUrl(urlText) {
    let urlStr = urlText.trim();
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(urlStr))
      urlStr = 'https://' + urlStr;
    return urlStr;
  }
  /* Handle the add (generate HTML) request. The original URL and the
     original HTML are sent to the AI. The modified HTML is shown in 
     a new tab. If requested, a rule is created for the modified HTML
     as the last step. This routine returns true if the modified HTML
     was generated and false otherwise. Later requests are ignored 
     until the first request is done. */
  static async onAdd() {
    if (HDLmWebMcpAdder.addBusy)
      return false;
    HDLmWebMcpAdder.addBusy = true;
    try {
      let urlStr = HDLmWebMcpAdder.urlStr;
      let aiResult = await HDLmAI.openRouterModifyWebpageV1(urlStr,
                                                            HDLmWebMcpAdder.originalHtml,
                                                            "",
                                                            useAIVersionWmcWMV1,
                                                            openRouterChatTemplatesWmcWMV1,
                                                            openRouterResponseFormatTypeJsonObjectWmcWMV1,
                                                            openRouterResponseJsonSchemaAdderWmcWMV1,
                                                            "",
                                                            "");
      let modifiedHtml = null;
      if (aiResult != null                                &&
          typeof(aiResult) == 'object'                    &&
          typeof(aiResult['modifiedHtml']) == 'string'    &&
          aiResult['modifiedHtml'].trim() != '')
        modifiedHtml = aiResult['modifiedHtml'];
      if (modifiedHtml == null) {
        let errorText = 'MCP functionality could not be added';
        if (typeof(aiResult) == 'string')
          errorText += ': ' + aiResult;
        HDLmWebMcpAdder.displayErrorMessage(errorText);
        return false;
      }
      let webpageStr = HDLmWebMcpAdder.addGoogleAnalyticsTag(modifiedHtml, urlStr);
      HDLmWebMcpAdder.generatedHtml = webpageStr;
      HDLmWebMcpAdder.openGeneratedTab(webpageStr);
      /* Creating the rule is the last step of add processing */
      if (HDLmWebMcpAdder.createRule) {
        try {
          HDLmHtml.storeWebpageRule({ urlStr: urlStr, webpageStr: webpageStr });
        }
        catch (errorObj) {
          console.error(errorObj);
          HDLmWebMcpAdder.displayErrorMessage('The rule could not be created: ' + errorObj.message);
        }
      }
      return true;
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebMcpAdder.displayErrorMessage('MCP functionality could not be added: ' + errorObj.message);
      return false;
    }
    finally {
      HDLmWebMcpAdder.addBusy = false;
    }
  }
  /* Handle a change in the create rule checkbox. The checkbox works
     even if a URL has not been entered. */
  static onCreateRuleChange(checked) {
    HDLmWebMcpAdder.createRule = checked;
  }
  /* Handle the save (generated HTML) request */
  static async onSaveHtml() {
    let errorText = await HDLmHtml.saveHtml('generated_webpage',
                                            HDLmWebMcpAdder.generatedHtml);
    if (errorText != null)
      HDLmWebMcpAdder.displayErrorMessage(errorText);
  }
  /* Handle the enter key in the URL input area. The URL is checked and
     the original webpage is obtained. If this works, the original 
     webpage is shown in a second tab. This routine returns an object 
     with the URL string if all of this works and null otherwise. */
  static async onUrlEnter(urlText) {
    if (urlText.trim() == '') {
      HDLmWebMcpAdder.displayErrorMessage('Please enter a URL');
      return null;
    }
    let urlStr = HDLmWebMcpAdder.normalizeUrl(urlText);
    let errorText = HDLmWebMcpAdder.checkUrlValid(urlStr);
    if (errorText != '') {
      HDLmWebMcpAdder.displayErrorMessage('The URL is not valid: ' + errorText);
      return null;
    }
    let originalHtml;
    try {
      let response = await fetch(urlStr);
      if (!response.ok) {
        HDLmWebMcpAdder.displayErrorMessage('The original webpage could not be obtained: ' + response.status + ' ' + response.statusText);
        return null;
      }
      originalHtml = await response.text();
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebMcpAdder.displayErrorMessage('The original webpage could not be obtained: ' + errorObj.message);
      return null;
    }
    HDLmWebMcpAdder.urlStr = urlStr;
    HDLmWebMcpAdder.originalHtml = originalHtml;
    HDLmWebMcpAdder.generatedHtml = null;
    HDLmWebMcpAdder.openOriginalTab(urlStr);
    return { urlStr: urlStr };
  }
  /* Show the modified webpage in a tab. The tab is created when the
     modified webpage is available. The modified HTML is written 
     directly to the tab. */
  static openGeneratedTab(htmlStr) {
    let generatedTab = HDLmWebMcpAdder.generatedTab;
    if (generatedTab == null || generatedTab.closed)
      generatedTab = window.open('', '_blank');
    if (generatedTab == null) {
      HDLmWebMcpAdder.displayErrorMessage('The browser blocked the tab for the modified webpage. Please allow pop-ups for this site and add again.');
      return;
    }
    generatedTab.document.open();
    generatedTab.document.write(htmlStr);
    generatedTab.document.close();
    HDLmWebMcpAdder.generatedTab = generatedTab;
  }
  /* Show the original webpage in a tab. The tab is created when the
     original webpage is obtained. The tab shows what the original URL 
     produces. The first tab is given the focus again. */
  static openOriginalTab(urlStr) {
    let originalTab = HDLmWebMcpAdder.originalTab;
    if (originalTab != null && !originalTab.closed)
      originalTab.location.href = urlStr;
    else
      originalTab = window.open(urlStr, '_blank');
    if (originalTab == null)
      HDLmWebMcpAdder.displayErrorMessage('The browser blocked the tab for the original webpage. Please allow pop-ups for this site.');
    HDLmWebMcpAdder.originalTab = originalTab;
    window.focus();
  }
  /* Determine if this program should run. The window location path 
     name is passed to this routine. This routine returns true if the
     program should run and false otherwise. */
  static shouldProgramRun(pathName) {
    let lowerPathName = pathName.toLowerCase();
    if (lowerPathName.endsWith('index.html'))
      return true;
    if (lowerPathName.includes('/webmcpadder') ||
        lowerPathName.includes('/mcpadder'))
      return true;
    return false;
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     changes the visibility of the browser. */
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
      HDLmWebMcpAdder.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebMcpAdder.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden'                                                                 &&
        HDLmWebMcpAdder.visibilityChangeHiddenCount > 1                                                      &&
        HDLmWebMcpAdder.visibilityChangeHiddenCount > HDLmWebMcpAdder.visibilityChangeVisibleCount            &&
        HDLmWebMcpAdder.visibilityChangeResolveFunction != null)
      HDLmWebMcpAdder.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
/* True while an add request is running */
HDLmWebMcpAdder.addBusy = false;
/* The resolve function for the before unload promise */
HDLmWebMcpAdder.beforeUnloadResolveFunction = null;
/* True if a rule should be created for the modified webpage */
HDLmWebMcpAdder.createRule = false;
/* The generated HTML (the original webpage with MCP functionality added) */
HDLmWebMcpAdder.generatedHtml = null;
/* The tab showing the modified webpage */
HDLmWebMcpAdder.generatedTab = null;
/* The HTML of the original webpage */
HDLmWebMcpAdder.originalHtml = null;
/* The tab showing the original webpage */
HDLmWebMcpAdder.originalTab = null;
/* The URL of the original webpage */
HDLmWebMcpAdder.urlStr = null;
/* The number of times the browser became hidden and visible */
HDLmWebMcpAdder.visibilityChangeHiddenCount = 0;
HDLmWebMcpAdder.visibilityChangeVisibleCount = 0;
/* The resolve function for the visibility change promise */
HDLmWebMcpAdder.visibilityChangeResolveFunction = null;
