/**
 * HDLmWebpagesImprover short summary.
 *
 * HDLmWebpagesImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI
   code is used by the webpages improver */
let useAIVersionWpsWIV1 = 'openRouterWpsWIV1';
/* The heading is set below. It is in this object so that it
   can be easily accessed and changed if needed. */
const headingWpsWIV1 = {
  'pageText': 'Pages Revenue Improver'
};
/* The help text is set below. It labels and explains the related
   parts of the user interface. The suggestion placeholder text is
   never sent to the host AI. */
const helpTextWpsWIV1 = {
  'url':                   'Enter URL (of website) to improve',
  'suggestion':            'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the pages revenue improver',
  'createRule':            'Create rules for the updated pages',
  'progress':              'URLs processed',
  'improve':               'Improve',
  'directory':             'Enter a directory where webpages will be saved'
};
/* The chat templates are used to build the prompts sent to the AI */
const openRouterChatTemplatesWpsWIV1 = {
  'context': 'You are an expert at improving webpages to increase conversion rates and revenue.\n' +
             'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
             'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
             'If the original HTML has any newline characters, preserve them in the improved HTML.\n' +
             'Return the complete improved HTML and a list of improvements made, each with a What field and a Why field.\n' +
             'If the User suggestion is empty, ignore it.\n',
  'webpageServer': 'Please improve the passed HTML to increase conversion rates ' +
                   'and revenue.\n' +
                   'Return the complete improved HTML.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{html}}\n' +
                   'User suggestion: {{suggest}}\n'
};
/* Build the JSON response format. This response format is
   used to get JSON output from an LLM. */
const openRouterResponseFormatTypeJsonObjectWpsWIV1 = {
  'type': 'json_object'
};
/* Build the JSON schema for the structured output response format.
   The response has the improved HTML and a list of improvements. */
const openRouterResponseJsonSchemaImproverWpsWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'webpagesImproverSchema',
    'description': 'Schema for an improved webpage and the list of improvements made to it',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'improvedHtml': {
          'type': 'string',
          'description': 'The complete improved HTML'
        },
        'improvements': {
          'type': 'array',
          'description': 'A list of the improvements made to the webpage',
          'items': {
            'type': 'object',
            'properties': {
              'What': {
                'type': 'string',
                'description': 'What specific change was made'
              },
              'Why': {
                'type': 'string',
                'description': 'Why the change will improve conversion and revenue'
              }
            },
            'required': ['What', 'Why'],
            'additionalProperties': false
          }
        }
      },
      'required': ['improvedHtml', 'improvements'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebpagesImprover class doesn't actually do anything by itself.
   However, it does define a set of static methods that are used to improve
   the webpages of a website. No instances of this class can ever be created.
   The main routine is invoked by other code (for example, HDLmMain.js). */
class HDLmWebpagesImprover {
  /* The original URL (with a protocol) and the HTML for the original URL */
  static currentUrl = null;
  static originalHtml = null;
  /* Should rules be created for the improved webpages? */
  static createRuleFlag = false;
  /* Is an improve request running now? */
  static improveRunning = false;
  /* The progress information, the routines that are told when the progress
     information changes, and the timing information used to guess how much
     of the current URL has been done */
  static progressInfo = { started: false,
                          processing: false,
                          processedCount: 0,
                          totalCount: 0,
                          currentNumber: 0,
                          fraction: 0 };
  static progressListeners = [];
  static progressPageStartMs = 0;
  static progressDoneDurationMs = 0;
  /* Counts and functions used to handle browser events */
  static visibilityChangeHiddenCount = 0;
  static visibilityChangeVisibleCount = 0;
  static visibilityChangeResolveFunction = null;
  static beforeUnloadResolveFunction = null;
  /* This routine adds a Google Analytics tag to a block of HTML. The tag
     includes a marker string and the current date and GMT time. The
     modified HTML is returned to the caller. */
  static addGoogleAnalyticsTag(htmlStr) {
    let now = new Date();
    let dateGmt = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let timeGmt = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    let gaTagValue = 'HDLmGAWpsTag-' + dateGmt + '-' + timeGmt;
    let gaScript = '<script>(function(){var tag="' + gaTagValue +
                   '";if(typeof gtag==="function"){gtag("event",tag,' +
                   '{event_category:"HDLmGAWpsTag",event_label:tag});}})();</script>';
    let bodyClose = htmlStr.toLowerCase().lastIndexOf('</body>');
    if (bodyClose >= 0)
      return htmlStr.substring(0, bodyClose) + gaScript + htmlStr.substring(bodyClose);
    return htmlStr + gaScript;
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     unloads the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebpagesImprover.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser. The
     routine is used to resolve the promise that was created before
     the user unloaded the browser. */
  static beforeUnloadDone(event) {
    if (HDLmWebpagesImprover.beforeUnloadResolveFunction != null)
      HDLmWebpagesImprover.beforeUnloadResolveFunction('The browser was unloaded');
  }
  /* This routine builds the properties passed to the React code. The
     properties contain the heading, the help text, and the routines
     that do the actual work. */
  static buildAppProps() {
    return { heading: headingWpsWIV1,
             helpText: helpTextWpsWIV1,
             getProgress: HDLmWebpagesImprover.getProgressInfo,
             subscribeProgress: HDLmWebpagesImprover.subscribeProgress,
             onUrlEnter: HDLmWebpagesImprover.handleUrlEnter,
             onImprove: HDLmWebpagesImprover.handleImprove,
             onCreateRuleChange: HDLmWebpagesImprover.handleCreateRuleChange };
  }
  /* This routine builds the relative file-system save path from the
     path of a URL. Each '/' in the path becomes a subfolder. A path
     that is empty or that ends with '/' gets index.html added to it.
     A last part with no file extension gets .html added to it so that
     it can not conflict with a subfolder of the same name. The relative
     path is returned to the caller. */
  static buildSaveRelativePath(pathValue) {
    let pathParts = [];
    for (let onePart of pathValue.split('/')) {
      let decodedPart;
      try {
        decodedPart = decodeURIComponent(onePart);
      }
      catch (errorObj) {
        decodedPart = onePart;
      }
      /* Empty parts and parts that move around the folder tree are ignored */
      if (decodedPart == '' || decodedPart == '.' || decodedPart == '..')
        continue;
      pathParts.push(decodedPart);
    }
    if (pathParts.length == 0 || pathValue.endsWith('/'))
      pathParts.push('index.html');
    else if (pathParts[pathParts.length - 1].indexOf('.') < 0)
      pathParts[pathParts.length - 1] += '.html';
    return pathParts.join('/');
  }
  /* Check if the server is reachable by sending a server-status
     message over HTTP GET. This routine returns true if the server
     is up and false if the server is down. */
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
  /* This routine displays an error message passed to it. The
     error message is displayed as an alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* This routine fetches the HTML for a URL. The HTML is returned
     to the caller. If the HTML cannot be fetched or the URL is not
     a webpage, a null value is returned to the caller. */
  static async fetchPageHtml(urlStr) {
    try {
      let responseObj = await fetch(urlStr);
      if (!responseObj.ok) {
        console.log('HDLmWebpagesImprover.fetchPageHtml: status = ' + responseObj.status + ' for ' + urlStr);
        return null;
      }
      let contentType = responseObj.headers.get('content-type');
      if (contentType != null && !contentType.toLowerCase().includes('html')) {
        console.log('HDLmWebpagesImprover.fetchPageHtml: content type = ' + contentType + ' for ' + urlStr);
        return null;
      }
      return await responseObj.text();
    }
    catch (errorObj) {
      console.error(errorObj);
      return null;
    }
  }
  /* This routine walks the path parts array and creates or opens
     the required subdirectory handles under the root handle.
     The final directory handle is returned to the caller. */
  static async getDirectoryHandleForPath(rootDirectoryHandle, pathParts) {
    let directoryHandle = rootDirectoryHandle;
    for (let onePart of pathParts)
      directoryHandle = await directoryHandle.getDirectoryHandle(onePart, { create: true });
    return directoryHandle;
  }
  /* This routine gets the modified website URL. The protocol prefix
     (and the '://' after it), the query string, and the fragment are
     removed. A path of '/' becomes an empty string. */
  static getModifiedWebsiteUrl(urlStr) {
    let modifiedUrl = urlStr.trim();
    modifiedUrl = modifiedUrl.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
    modifiedUrl = modifiedUrl.split('#')[0];
    modifiedUrl = modifiedUrl.split('?')[0];
    let slashIndex = modifiedUrl.indexOf('/');
    if (slashIndex >= 0 && modifiedUrl.substring(slashIndex) == '/')
      modifiedUrl = modifiedUrl.substring(0, slashIndex);
    return modifiedUrl;
  }
  /* This routine guesses the fraction (0.0 to 1.0) of all of the URLs
     that have been processed. The guess includes the fraction of the
     current URL that has been done. That fraction is based on how long
     the prior URLs took. There is no history for the first URL, so the
     fraction for the first URL is zero. */
  static getProgressFraction(infoObj) {
    if (infoObj['totalCount'] <= 0)
      return 0;
    let currentFraction = 0;
    if (infoObj['processing'] && infoObj['processedCount'] > 0) {
      let averageMs = HDLmWebpagesImprover.progressDoneDurationMs / infoObj['processedCount'];
      if (averageMs > 0)
        currentFraction = Math.min(1, (Date.now() - HDLmWebpagesImprover.progressPageStartMs) / averageMs);
    }
    return Math.min(1, (infoObj['processedCount'] + currentFraction) / infoObj['totalCount']);
  }
  /* This routine returns the current progress information */
  static getProgressInfo() {
    return HDLmWebpagesImprover.progressInfo;
  }
  /* This routine scans a webpage for links to other webpages of the same
     website. An array of the URLs (with no query string or fragment) is
     returned to the caller. */
  static getUrlsFromHtml(htmlStr, pageUrl) {
    let pageUrlObj = new URL(pageUrl);
    let htmlDoc = new DOMParser().parseFromString(htmlStr, 'text/html');
    let urlList = [];
    for (let anchorElement of htmlDoc.querySelectorAll('a[href]')) {
      let hrefStr = anchorElement.getAttribute('href').trim();
      if (hrefStr == '')
        continue;
      let linkUrlObj;
      try {
        linkUrlObj = new URL(hrefStr, pageUrl);
      }
      catch (errorObj) {
        continue;
      }
      if (linkUrlObj.protocol != 'http:' && linkUrlObj.protocol != 'https:')
        continue;
      if (linkUrlObj.host != pageUrlObj.host)
        continue;
      /* Only links that may be webpages are used. Links to other
         types of files (such as images) are ignored. */
      let lastPart = linkUrlObj.pathname.split('/').pop();
      let dotIndex = lastPart.lastIndexOf('.');
      if (dotIndex >= 0 && !/^(html?|xhtml|php|aspx?|jsp)$/i.test(lastPart.substring(dotIndex + 1)))
        continue;
      linkUrlObj.hash = '';
      linkUrlObj.search = '';
      urlList.push(linkUrlObj.href);
    }
    return urlList;
  }
  /* This routine is called when the user changes the state of the
     checkbox that controls whether rules are created */
  static handleCreateRuleChange(checkedValue) {
    HDLmWebpagesImprover.createRuleFlag = checkedValue;
  }
  /* This routine improves the website. The user is asked for the
     directory used to save the improved webpages. This must be done
     first so that the browser still allows the prompt. Later requests
     are ignored until the first request is done. */
  static async handleImprove(suggestionText) {
    if (HDLmWebpagesImprover.improveRunning)
      return;
    if (HDLmWebpagesImprover.currentUrl == null || HDLmWebpagesImprover.originalHtml == null)
      return;
    HDLmWebpagesImprover.improveRunning = true;
    try {
      if (typeof(window.showDirectoryPicker) != 'function') {
        HDLmWebpagesImprover.displayErrorMessage('The browser does not support directory selection');
        return;
      }
      let directoryHandle = await window.showDirectoryPicker({ mode: 'readwrite',
                                                               startIn: 'documents' });
      /* The suggestion placeholder text is never sent to the host AI */
      let localSuggestion = typeof(suggestionText) == 'string' ? suggestionText.trim() : '';
      if (localSuggestion == helpTextWpsWIV1['suggestionPlaceholder'])
        localSuggestion = '';
      await HDLmWebpagesImprover.improveWebsiteAndSave(directoryHandle, localSuggestion);
    }
    catch (errorObj) {
      if (errorObj != null && errorObj.name == 'AbortError')
        console.log('HDLmWebpagesImprover.handleImprove: the user did not select a directory');
      else {
        console.error(errorObj);
        HDLmWebpagesImprover.displayErrorMessage('An error occurred while improving the website: ' + errorObj.message);
      }
    }
    finally {
      HDLmWebpagesImprover.improveRunning = false;
    }
  }
  /* This routine is called when the user presses the enter key in the
     URL input area. The URL is checked and the HTML for the URL is
     fetched. The URL (with a protocol) is returned to the caller. If
     the URL is not valid or cannot be fetched, an error message is
     displayed and a null value is returned. */
  static async handleUrlEnter(urlText) {
    if (HDLmWebpagesImprover.improveRunning) {
      HDLmWebpagesImprover.displayErrorMessage('The URL can not be changed while webpages are being improved');
      return null;
    }
    let validateResult = HDLmWebpagesImprover.validateUrl(urlText);
    if (validateResult[0] != '') {
      HDLmWebpagesImprover.displayErrorMessage('The URL is not valid: ' + validateResult[0]);
      return null;
    }
    let urlStr = validateResult[1];
    let originalHtml = await HDLmWebpagesImprover.fetchPageHtml(urlStr);
    if (originalHtml == null) {
      HDLmWebpagesImprover.displayErrorMessage('The webpage ' + urlStr + ' could not be fetched');
      return null;
    }
    HDLmWebpagesImprover.currentUrl = urlStr;
    HDLmWebpagesImprover.originalHtml = originalHtml;
    HDLmWebpagesImprover.progressDoneDurationMs = 0;
    HDLmWebpagesImprover.progressInfo = { started: false,
                                          processing: false,
                                          processedCount: 0,
                                          totalCount: 0,
                                          currentNumber: 0,
                                          fraction: 0 };
    HDLmWebpagesImprover.updateProgress({});
    return urlStr;
  }
  /* This routine improves each webpage of the website and immediately
     saves each improved webpage in the directory selected by the user.
     The webpages are kept in a queue. Each webpage is scanned for links
     to additional webpages and a webpage is removed from the queue after
     it has been improved. */
  static async improveWebsiteAndSave(directoryHandle, suggestionText) {
    let startUrl = HDLmWebpagesImprover.currentUrl;
    let startHtml = HDLmWebpagesImprover.originalHtml;
    let failedCount = 0;
    let processedCount = 0;
    /* The list (queue) of webpages to improve and the modified URLs of the
       webpages that are queued or that have been processed */
    let urlQueue = [startUrl];
    let queuedUrls = new Set([HDLmWebpagesImprover.getModifiedWebsiteUrl(startUrl)]);
    let processedUrls = new Set();
    HDLmWebpagesImprover.progressDoneDurationMs = 0;
    HDLmWebpagesImprover.updateProgress({ started: true,
                                          processing: true,
                                          processedCount: 0,
                                          totalCount: 1,
                                          currentNumber: 1 });
    /* The guess of how much of the current URL is done changes over time */
    let progressTimer = setInterval(() => HDLmWebpagesImprover.updateProgress({}), 500);
    try {
      while (urlQueue.length > 0) {
        let pageUrl = urlQueue[0];
        let modifiedUrl = HDLmWebpagesImprover.getModifiedWebsiteUrl(pageUrl);
        HDLmWebpagesImprover.progressPageStartMs = Date.now();
        HDLmWebpagesImprover.updateProgress({ processedCount: processedCount,
                                              totalCount: processedCount + urlQueue.length,
                                              currentNumber: processedCount + 1 });
        let originalHtml = pageUrl == startUrl ? startHtml :
                                                 await HDLmWebpagesImprover.fetchPageHtml(pageUrl);
        let improvedHtml = null;
        if (originalHtml != null) {
          for (let foundUrl of HDLmWebpagesImprover.getUrlsFromHtml(originalHtml, pageUrl)) {
            console.log('Found URL to possibly queue:', foundUrl);
            let foundModifiedUrl = HDLmWebpagesImprover.getModifiedWebsiteUrl(foundUrl);
            if (processedUrls.has(foundModifiedUrl)) {
              console.log('URL already processed:', foundUrl);
              continue;
            }
            if (queuedUrls.has(foundModifiedUrl)) {
              console.log('URL already queued:', foundUrl);
              continue;
            }
            queuedUrls.add(foundModifiedUrl);
            urlQueue.push(foundUrl);
          }
          HDLmWebpagesImprover.updateProgress({ totalCount: processedCount + urlQueue.length });
          try {
            let aiResult = await HDLmAI.openRouterModifyWebpageV1(pageUrl,
                                                                  originalHtml,
                                                                  suggestionText,
                                                                  useAIVersionWpsWIV1,
                                                                  openRouterChatTemplatesWpsWIV1,
                                                                  openRouterResponseFormatTypeJsonObjectWpsWIV1,
                                                                  openRouterResponseJsonSchemaImproverWpsWIV1,
                                                                  '',
                                                                  '');
            if (aiResult != null && typeof(aiResult) == 'object' &&
                typeof(aiResult['improvedHtml']) == 'string' && aiResult['improvedHtml'] != '')
              improvedHtml = HDLmWebpagesImprover.addGoogleAnalyticsTag(aiResult['improvedHtml']);
          }
          catch (errorObj) {
            console.error(errorObj);
          }
        }
        if (improvedHtml != null) {
          /* Create the rule (if requested) as soon as the improved webpage is available */
          if (HDLmWebpagesImprover.createRuleFlag) {
            try {
              HDLmHtml.storeWebpageRule({
                urlStr: pageUrl,
                webpageStr: improvedHtml
              });
            }
            catch (errorObj) {
              console.error(errorObj);
              HDLmWebpagesImprover.displayErrorMessage('The rule could not be created: ' + errorObj.message);
            }
          }
          try {
            await HDLmWebpagesImprover.savePage(directoryHandle, pageUrl, improvedHtml);
          }
          catch (errorObj) {
            console.error(errorObj);
            failedCount++;
          }
        }
        else {
          console.log('HDLmWebpagesImprover - The webpage could not be improved: ' + pageUrl);
          failedCount++;
        }
        /* The webpage is removed from the queue after it has been processed */
        urlQueue.shift();
        queuedUrls.delete(modifiedUrl);
        processedUrls.add(modifiedUrl);
        processedCount++;
        HDLmWebpagesImprover.progressDoneDurationMs += Date.now() - HDLmWebpagesImprover.progressPageStartMs;
        HDLmWebpagesImprover.updateProgress({ processedCount: processedCount,
                                              totalCount: processedCount + urlQueue.length });
      }
    }
    finally {
      clearInterval(progressTimer);
      HDLmWebpagesImprover.updateProgress({ processing: false });
    }
    if (failedCount > 0)
      HDLmWebpagesImprover.displayErrorMessage(failedCount + ' webpage(s) could not be improved or saved');
  }
  /* Provide the main routine */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebpagesImprover.shouldProgramRun(windowLocationPathName))
      return;
    let stage = HDLmWebpagesImproverStageTypes.getConfigs;
    HDLmWebpagesImprover.nextStage(stage, null);
  }
  /* This routine handles the next stage of webpages improver processing.
     The next stage is determined by many things, not the least of
     which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      switch (stage) {
        /* Get the configs */
        case HDLmWebpagesImproverStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          /* Set either production mode on or off depending on what
             domain name was used to launch this code. Note that
             under the debugger, the window location is an empty string. */
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null      &&
              windowLocationHostName != undefined &&
              windowLocationHostName.indexOf('t') > 0)
            localMode = false;
          else
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebpagesImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set */
        case HDLmWebpagesImproverStageTypes.setTitle: {
          stage = HDLmWebpagesImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebpagesImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpagesImprover.checkServerStatus();
          if (serverUp == false) {
            HDLmWebpagesImprover.displayErrorMessage('The server is unavailable');
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpagesImproverStageTypes.showWebpagesUi;
          break;
        }
        /* Show the initial webpages UI */
        case HDLmWebpagesImproverStageTypes.showWebpagesUi: {
          let reactRoot = HDLmReactSix.getRootContainer('leftAndRightPage');
          HDLmReactSix.renderApp(reactRoot, HDLmWebpagesImprover.buildAppProps());
          window.focus();
          stage = HDLmWebpagesImproverStageTypes.visibilityChange;
          break;
        }
        /* Handle visibility changes of the browser. This may happen
           quite soon or it may take a while. */
        case HDLmWebpagesImproverStageTypes.visibilityChange: {
          HDLmWebpagesImprover.visibilityChangeAdd();
          let visibilityChangePromise = new Promise(function (resolve) {
            HDLmWebpagesImprover.visibilityChangeResolveFunction = resolve;
          });
          visibilityChangePromise.then(function (responseText) {
            console.log(responseText);
          });
          stage = HDLmWebpagesImproverStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser. This may happen
           quite soon or it may take a while. */
        case HDLmWebpagesImproverStageTypes.beforeUnload: {
          HDLmWebpagesImprover.beforeUnloadAdd();
          let beforeUnloadPromise = new Promise(function (resolve) {
            HDLmWebpagesImprover.beforeUnloadResolveFunction = resolve;
          });
          beforeUnloadPromise.then(function (responseText) {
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
  /* This routine saves one improved webpage in the directory selected
     by the user. Subfolders are created as needed so that the folder
     tree matches the website. */
  static async savePage(rootDirectoryHandle, pageUrl, htmlStr) {
    let relativePath = HDLmWebpagesImprover.buildSaveRelativePath(new URL(pageUrl).pathname);
    let pathParts = relativePath.split('/');
    let fileName = pathParts.pop();
    let targetDirectoryHandle = await HDLmWebpagesImprover.getDirectoryHandleForPath(rootDirectoryHandle, pathParts);
    let fileHandle = await targetDirectoryHandle.getFileHandle(fileName, { create: true });
    let writableHandle = await fileHandle.createWritable();
    await writableHandle.write(htmlStr);
    await writableHandle.close();
  }
  /* This routine determines if the program should run. The window location
     path name is passed to this routine. A boolean is returned to the caller. */
  static shouldProgramRun(pathName) {
    let lowerPathName = pathName.toLowerCase();
    if (lowerPathName.endsWith('index.html'))
      return true;
    if (lowerPathName.includes('/webpagesimprover'))
      return true;
    return false;
  }
  /* This routine adds a routine that is called when the progress
     information changes. The routine that removes the added routine
     is returned to the caller. */
  static subscribeProgress(listenerFunction) {
    HDLmWebpagesImprover.progressListeners.push(listenerFunction);
    return function () {
      HDLmWebpagesImprover.progressListeners = HDLmWebpagesImprover.progressListeners.filter(function (oneListener) {
        return oneListener != listenerFunction;
      });
    };
  }
  /* This routine updates the progress information. The changes passed
     to this routine are merged into the progress information and the
     fraction is guessed again. A new object is built each time so that
     React notices the change. All of the listeners are then told. */
  static updateProgress(changesObj) {
    let newInfo = Object.assign({}, HDLmWebpagesImprover.progressInfo, changesObj);
    newInfo['fraction'] = HDLmWebpagesImprover.getProgressFraction(newInfo);
    HDLmWebpagesImprover.progressInfo = newInfo;
    for (let oneListener of HDLmWebpagesImprover.progressListeners)
      oneListener(newInfo);
  }
  /* This routine checks a URL as much as possible. A protocol is added if
     the URL does not have one. An array is returned to the caller. The first
     entry is an error message (or an empty string). The second entry is the
     URL (with a protocol) if the URL is valid. */
  static validateUrl(urlText) {
    let urlStr = typeof(urlText) == 'string' ? urlText.trim() : '';
    if (urlStr == '')
      return ['The URL is empty', null];
    if (/\s/.test(urlStr))
      return ['The URL contains a blank', null];
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(urlStr))
      urlStr = 'https://' + urlStr;
    let urlObj;
    try {
      urlObj = new URL(urlStr);
    }
    catch (errorObj) {
      return [errorObj.message, null];
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return ['The protocol must be http or https', null];
    let hostName = urlObj.hostname;
    if (hostName == '')
      return ['The host name is missing', null];
    /* A host name must be localhost, an IPv6 address, or have a valid domain name */
    if (hostName != 'localhost' && !hostName.startsWith('[')) {
      if (!hostName.includes('.'))
        return ['The host name is not a domain name', null];
      for (let label of hostName.split('.')) {
        if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(label))
          return ['The host name is not valid', null];
      }
    }
    urlObj.hash = '';
    return ['', urlObj.href];
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     changes the visibility of the browser. */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebpagesImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility of the
     browser. The routine is used to resolve the promise that was created
     before the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebpagesImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebpagesImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebpagesImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebpagesImprover.visibilityChangeHiddenCount > HDLmWebpagesImprover.visibilityChangeVisibleCount &&
        HDLmWebpagesImprover.visibilityChangeResolveFunction != null)
      HDLmWebpagesImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
