/**
 * HDLmWebsiteImprover short summary.
 *
 * HDLmWebsiteImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI
   code is used by the website improver */
let useAIVersionWsiWIV1 = 'openRouterWsiWIV1';
/* The heading is set below. It is in this object so that it
   can be easily accessed and changed if needed. */
const headingWsiWIV1 = {
  'pageText': 'Site Revenue Improver'
};
/* The help text is set below. It labels and explains the related
   parts of the user interface. The suggestion placeholder text is
   never sent to the host AI. */
const helpTextWsiWIV1 = {
  'url':                   'Enter URL (of website) to improve',
  'suggestion':            'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the site revenue improver',
  'createRule':            'Create rules for the improved pages',
  'directory':             'Enter a directory where webpages will be saved'
};
/* The chat templates are used to build the prompts sent to the AI */
const openRouterChatTemplatesWsiWIV1 = {
  'context': 'You are an expert at improving websites to increase conversion rates and revenue.\n' +
             'Improve all of the webpages of the website at the passed URL.\n' +
             'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
             'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
             'If the original HTML has any newline characters, preserve them in the improved HTML.\n' +
             'Return the complete improved website as an array of webpages, each with a path and the complete improved HTML, ' +
             'and a list of improvements made, each with a What field and a Why field.\n' +
             'If the User suggestion is empty, ignore it.\n',
  'webpageServer': 'Please improve all of the webpages the following URL/website to increase conversion rates ' +
                   'and revenue.\n' +
                   'Return the complete improved website.\n' +
                   '\n' +
                   'URL:\n' +
                   '{{url}}\n' +
                   'User suggestion: {{suggest}}\n'
};
const openRouterResponseFormatTypeJsonObjectWsiWIV1 = {
  'type': 'json_object'
};
const openRouterResponseJsonSchemaImproverWsiWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'websiteImproverSchema',
    'description': 'Schema for an improved website and the list of improvements made to it',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'improvedSite': {
          'type': 'array',
          'description': 'The improved webpages of the website',
          'items': {
            'type': 'object',
            'properties': {
              'path': {
                'type': 'string',
                'description': 'The path of the webpage within the website'
              },
              'html': {
                'type': 'string',
                'description': 'The complete improved HTML of the webpage'
              }
            },
            'required': ['path', 'html'],
            'additionalProperties': false
          }
        },
        'improvements': {
          'type': 'array',
          'description': 'A list of the improvements made to the website',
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
      'required': ['improvedSite', 'improvements'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebsiteImprover class doesn't actually do anything by itself.
   However, it does define a set of static methods that are used to improve
   a website. No instances of this class can ever be created. The main
   routine is invoked by other code (for example, HDLmMain.js). */
class HDLmWebsiteImprover {
  /* The original URL (with a protocol) and the HTML for the original URL */
  static currentUrl = null;
  static originalHtml = null;
  /* Should rules be created for the improved webpages? */
  static createRuleFlag = false;
  /* Is an improve request running now? */
  static improveRunning = false;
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
    let gaTagValue = 'HDLmGAWsiTag-' + dateGmt + '-' + timeGmt;
    let gaScript = '<script>(function(){var tag="' + gaTagValue +
                   '";if(typeof gtag==="function"){gtag("event",tag,' +
                   '{event_category:"HDLmGAWsiTag",event_label:tag});}})();</script>';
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
      HDLmWebsiteImprover.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser. The
     routine is used to resolve the promise that was created before
     the user unloaded the browser. */
  static beforeUnloadDone(event) {
    if (HDLmWebsiteImprover.beforeUnloadResolveFunction != null)
      HDLmWebsiteImprover.beforeUnloadResolveFunction('The browser was unloaded');
  }
  /* This routine builds the properties passed to the React code. The
     properties contain the heading, the help text, and the routines
     that do the actual work. */
  static buildAppProps() {
    return { heading: headingWsiWIV1,
             helpText: helpTextWsiWIV1,
             onUrlEnter: HDLmWebsiteImprover.handleUrlEnter,
             onImprove: HDLmWebsiteImprover.handleImprove,
             onCreateRuleChange: HDLmWebsiteImprover.handleCreateRuleChange };
  }
  /* This routine builds the outer improvements JSON object. If an
     existing outer object is passed, it is updated. Otherwise, a new
     outer object is created. Each improvement (a What and a Why) that
     is not already present is added. The timestamps follow the ISO
     standard. The outer object is returned to the caller. */
  static buildImprovementsJson(existingObj, improvementList) {
    let nowStr = new Date().toISOString();
    let outerObj = existingObj;
    if (outerObj == null || typeof(outerObj) != 'object' || !Array.isArray(outerObj['Improvements']))
      outerObj = { 'Version': 1,
                   'Created': nowStr,
                   'Last Modified': nowStr,
                   'Improvements': [] };
    for (let oneImprovement of improvementList) {
      if (oneImprovement == null || typeof(oneImprovement['What']) != 'string' || typeof(oneImprovement['Why']) != 'string')
        continue;
      let foundImprovement = outerObj['Improvements'].find(function(entry) {
        return entry['What'] == oneImprovement['What'] && entry['Why'] == oneImprovement['Why'];
      });
      /* An exactly equal improvement just has its modified time updated */
      if (foundImprovement != undefined)
        foundImprovement['Last Modified'] = nowStr;
      else
        outerObj['Improvements'].push({ 'Version': 1,
                                        'Created': nowStr,
                                        'Last Modified': nowStr,
                                        'What': oneImprovement['What'],
                                        'Why': oneImprovement['Why'] });
    }
    outerObj['Last Modified'] = nowStr;
    return outerObj;
  }
  /* This routine builds the relative file-system save path from the
     path of a URL. Each '/' in the path becomes a subfolder. A path
     that is empty or that ends with '/' gets index.html added to it.
     The relative path is returned to the caller. */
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
        console.log('HDLmWebsiteImprover.fetchPageHtml: status = ' + responseObj.status + ' for ' + urlStr);
        return null;
      }
      let contentType = responseObj.headers.get('content-type');
      if (contentType != null && !contentType.toLowerCase().includes('html')) {
        console.log('HDLmWebsiteImprover.fetchPageHtml: content type = ' + contentType + ' for ' + urlStr);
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
  /* This routine is called when the user changes the state of the
     checkbox that controls whether rules are created */
  static handleCreateRuleChange(checkedValue) {
    HDLmWebsiteImprover.createRuleFlag = checkedValue;
  }
  /* This routine improves the website. The user is asked for the
     directory used to save the original webpage, the improved webpages,
     and the improvements. This must be done first so that the browser
     still allows the prompt. Later requests are ignored until the first
     request is done. */
  static async handleImprove(suggestionText) {
    if (HDLmWebsiteImprover.improveRunning)
      return;
    if (HDLmWebsiteImprover.currentUrl == null || HDLmWebsiteImprover.originalHtml == null)
      return;
    HDLmWebsiteImprover.improveRunning = true;
    try {
      let directoryHandle = await window.showDirectoryPicker({ mode: 'readwrite',
                                                               startIn: 'documents' });
      /* The suggestion placeholder text is never sent to the host AI */
      let localSuggestion = typeof(suggestionText) == 'string' ? suggestionText.trim() : '';
      if (localSuggestion == helpTextWsiWIV1['suggestionPlaceholder'])
        localSuggestion = '';
      await HDLmWebsiteImprover.improveWebsiteAndSave(directoryHandle, localSuggestion);
    }
    catch (errorObj) {
      if (errorObj != null && errorObj.name == 'AbortError')
        console.log('HDLmWebsiteImprover.handleImprove: the user did not select a directory');
      else {
        console.error(errorObj);
        HDLmWebsiteImprover.displayErrorMessage('An error occurred while improving the website: ' + errorObj.message);
      }
    }
    finally {
      HDLmWebsiteImprover.improveRunning = false;
    }
  }
  /* This routine is called when the user presses the enter key in the
     URL input area. The URL is checked and the HTML for the URL is
     fetched. The URL (with a protocol) is returned to the caller. If
     the URL is not valid or cannot be fetched, an error message is
     displayed and a null value is returned. */
  static async handleUrlEnter(urlText) {
    let validateResult = HDLmWebsiteImprover.validateUrl(urlText);
    if (validateResult[0] != '') {
      HDLmWebsiteImprover.displayErrorMessage('The URL is not valid: ' + validateResult[0]);
      return null;
    }
    let urlStr = validateResult[1];
    let originalHtml = await HDLmWebsiteImprover.fetchPageHtml(urlStr);
    if (originalHtml == null) {
      HDLmWebsiteImprover.displayErrorMessage('The website ' + urlStr + ' could not be accessed');
      return null;
    }
    HDLmWebsiteImprover.currentUrl = urlStr;
    HDLmWebsiteImprover.originalHtml = originalHtml;
    return urlStr;
  }
  /* This routine improves the website and saves the results in the
     directory selected by the user. The original HTML is saved first.
     The host AI is then asked to improve the website. Each improved
     webpage is saved (and a rule is created, if requested) as soon as
     it is available. The improvements are saved last. */
  static async improveWebsiteAndSave(directoryHandle, suggestionText) {
    let startUrl = HDLmWebsiteImprover.currentUrl;
    let startUrlObj = new URL(startUrl);
    await HDLmWebsiteImprover.saveOriginalHtml(directoryHandle, HDLmWebsiteImprover.originalHtml);
    let aiResult = await HDLmAI.openRouterImproveWebsiteV1(startUrl,
                                                           suggestionText,
                                                           useAIVersionWsiWIV1,
                                                           openRouterChatTemplatesWsiWIV1,
                                                           openRouterResponseFormatTypeJsonObjectWsiWIV1,
                                                           openRouterResponseJsonSchemaImproverWsiWIV1);
    if (aiResult == null || typeof(aiResult) != 'object' || !Array.isArray(aiResult['improvedSite'])) {
      HDLmWebsiteImprover.displayErrorMessage('The website could not be improved');
      return;
    }
    let failedCount = 0;
    let savedUrls = new Set();
    for (let siteEntry of aiResult['improvedSite']) {
      if (siteEntry == null || typeof(siteEntry['path']) != 'string' || typeof(siteEntry['html']) != 'string') {
        failedCount++;
        continue;
      }
      let pageUrlObj;
      try {
        pageUrlObj = new URL(siteEntry['path'], startUrl);
      }
      catch (errorObj) {
        failedCount++;
        continue;
      }
      /* Only webpages of the original website are saved */
      if (pageUrlObj.host != startUrlObj.host) {
        failedCount++;
        continue;
      }
      pageUrlObj.search = '';
      pageUrlObj.hash = '';
      let pageUrl = pageUrlObj.href;
      let modifiedUrl = HDLmWebsiteImprover.getModifiedWebsiteUrl(pageUrl);
      if (savedUrls.has(modifiedUrl))
        continue;
      savedUrls.add(modifiedUrl);
      let improvedHtml = HDLmWebsiteImprover.addGoogleAnalyticsTag(siteEntry['html']);
      /* Create the rule (if requested) as soon as the improved webpage is available */
      if (HDLmWebsiteImprover.createRuleFlag) {
        try {
          HDLmHtml.storeWebpageRule({
            urlStr: pageUrl,
            webpageStr: improvedHtml
          });
        }
        catch (errorObj) {
          console.error(errorObj);
          HDLmWebsiteImprover.displayErrorMessage('The rule could not be created: ' + errorObj.message);
        }
      }
      try {
        await HDLmWebsiteImprover.savePage(directoryHandle, pageUrlObj.pathname, improvedHtml);
      }
      catch (errorObj) {
        console.error(errorObj);
        failedCount++;
      }
    }
    let improvementList = Array.isArray(aiResult['improvements']) ? aiResult['improvements'] : [];
    await HDLmWebsiteImprover.saveImprovements(directoryHandle, improvementList);
    if (failedCount > 0)
      HDLmWebsiteImprover.displayErrorMessage(failedCount + ' webpage(s) could not be saved');
  }
  /* Provide the main routine */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebsiteImprover.shouldProgramRun(windowLocationPathName))
      return;
    let stage = HDLmWebsiteImproverStageTypes.getConfigs;
    HDLmWebsiteImprover.nextStage(stage, null);
  }
  /* This routine handles the next stage of website improver processing.
     The next stage is determined by many things, not the least of
     which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      switch (stage) {
        /* Get the configs */
        case HDLmWebsiteImproverStageTypes.getConfigs: {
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
          stage = HDLmWebsiteImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set */
        case HDLmWebsiteImproverStageTypes.setTitle: {
          stage = HDLmWebsiteImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebsiteImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebsiteImprover.checkServerStatus();
          if (serverUp == false) {
            HDLmWebsiteImprover.displayErrorMessage('The server is unavailable');
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebsiteImproverStageTypes.showWebsiteUi;
          break;
        }
        /* Show the initial website UI */
        case HDLmWebsiteImproverStageTypes.showWebsiteUi: {
          let reactRoot = HDLmReactSeven.getRootContainer('leftAndRightPage');
          HDLmReactSeven.renderApp(reactRoot, HDLmWebsiteImprover.buildAppProps());
          window.focus();
          stage = HDLmWebsiteImproverStageTypes.visibilityChange;
          break;
        }
        /* Handle visibility changes of the browser. This may happen
           quite soon or it may take a while. */
        case HDLmWebsiteImproverStageTypes.visibilityChange: {
          HDLmWebsiteImprover.visibilityChangeAdd();
          let visibilityChangePromise = new Promise(function (resolve) {
            HDLmWebsiteImprover.visibilityChangeResolveFunction = resolve;
          });
          visibilityChangePromise.then(function (responseText) {
            console.log(responseText);
          });
          stage = HDLmWebsiteImproverStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser. This may happen
           quite soon or it may take a while. */
        case HDLmWebsiteImproverStageTypes.beforeUnload: {
          HDLmWebsiteImprover.beforeUnloadAdd();
          let beforeUnloadPromise = new Promise(function (resolve) {
            HDLmWebsiteImprover.beforeUnloadResolveFunction = resolve;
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
  /* This routine reads the existing Improvements.json file (if any)
     from the directory selected by the user. The parsed outer object
     is returned to the caller. A null value is returned if the file
     does not exist or cannot be parsed. */
  static async readExistingImprovements(directoryHandle) {
    try {
      let fileHandle = await directoryHandle.getFileHandle('Improvements.json');
      let fileObj = await fileHandle.getFile();
      return JSON.parse(await fileObj.text());
    }
    catch (errorObj) {
      return null;
    }
  }
  /* This routine saves the improvements as the Improvements.json file in
     the directory selected by the user. Improvements that were saved
     earlier are kept. */
  static async saveImprovements(directoryHandle, improvementList) {
    let existingObj = await HDLmWebsiteImprover.readExistingImprovements(directoryHandle);
    let outerObj = HDLmWebsiteImprover.buildImprovementsJson(existingObj, improvementList);
    await HDLmWebsiteImprover.writeFile(directoryHandle, 'Improvements.json', JSON.stringify(outerObj, null, 2));
  }
  /* This routine saves the original HTML in the directory selected by the
     user. The file name includes the current date and time. */
  static async saveOriginalHtml(directoryHandle, htmlStr) {
    let fileName = 'original_webpage-' + HDLmUtility.getIsoDate() + '-' + HDLmUtility.getIsoTime() + '.html';
    await HDLmWebsiteImprover.writeFile(directoryHandle, fileName, htmlStr);
  }
  /* This routine saves one improved webpage in the directory selected
     by the user. Subfolders are created as needed so that the folder
     tree matches the website. */
  static async savePage(rootDirectoryHandle, pathValue, htmlStr) {
    let relativePath = HDLmWebsiteImprover.buildSaveRelativePath(pathValue);
    let pathParts = relativePath.split('/');
    let fileName = pathParts.pop();
    let targetDirectoryHandle = await HDLmWebsiteImprover.getDirectoryHandleForPath(rootDirectoryHandle, pathParts);
    await HDLmWebsiteImprover.writeFile(targetDirectoryHandle, fileName, htmlStr);
  }
  /* This routine determines if the program should run. The window location
     path name is passed to this routine. A boolean is returned to the caller. */
  static shouldProgramRun(pathName) {
    let lowerPathName = pathName.toLowerCase();
    if (lowerPathName.endsWith('index.html'))
      return true;
    if (lowerPathName.includes('/websiteimprover'))
      return true;
    return false;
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
      HDLmWebsiteImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility of the
     browser. The routine is used to resolve the promise that was created
     before the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebsiteImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebsiteImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebsiteImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebsiteImprover.visibilityChangeHiddenCount > HDLmWebsiteImprover.visibilityChangeVisibleCount &&
        HDLmWebsiteImprover.visibilityChangeResolveFunction != null)
      HDLmWebsiteImprover.visibilityChangeResolveFunction('The browser was hidden');
  }
  /* This routine writes a string to a file in a directory. The file
     is created if it does not exist and replaced if it does. */
  static async writeFile(directoryHandle, fileName, textStr) {
    let fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
    let writableHandle = await fileHandle.createWritable();
    await writableHandle.write(textStr);
    await writableHandle.close();
  }
}
