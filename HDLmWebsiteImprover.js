/**
 * HDLmWebsiteImprover short summary.
 *
 * HDLmWebsiteImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
let useAIVersionWsiWIV1 = 'openRouterWsiWIV1';
const headingWsiWIV1 = {
  'pageText': 'Site Revenue Improver'
};
const helpTextWsiWIV1 = {
  'url': 'Enter URL (of website) to improve',
  'suggestion': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the site revenue improver',
  'createRule': 'Create rules for the improved pages',
  'improveButton': 'Improve',
  'improveButtonTitle': 'Convert the original website into the improved website',
  'directory': 'Enter a directory where webpages will be saved'
};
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
                'description': 'The complete improved HTML document for the webpage'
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
                'description': 'Why the change will increase conversion rates and revenue'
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
/* The HDLmWebsiteImprover class provides static methods for improving
   a website to increase conversion rates and revenue. The main routine
   is invoked by other code (for example, HDLmMain.js). No instances of
   this class are ever created. */
class HDLmWebsiteImprover {
  /* Add a base tag right after the opening head tag in HTML */
  static addBaseUrl(htmlStr, currentUrl) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    if (typeof(currentUrl) != 'string' || currentUrl == '')
      return htmlStr;
    let escapedUrl = currentUrl.replace(/"/g, '&quot;');
    let baseTag = '<base href="' + escapedUrl + '">';
    let headRegex = /<head(\s[^>]*)?>/i;
    if (headRegex.test(htmlStr))
      return htmlStr.replace(headRegex, function(matchStr) {
        return matchStr + baseTag;
      });
    let htmlRegex = /<html(\s[^>]*)?>/i;
    if (htmlRegex.test(htmlStr))
      return htmlStr.replace(htmlRegex, function(matchStr) {
        return matchStr + '<head>' + baseTag + '</head>';
      });
    return '<head>' + baseTag + '</head>' + htmlStr;
  }
  /* Add a script to the generated HTML that sends a Google Analytics tag
     using HDLmGAWsiTag and the GMT date and time separated by underscores */
  static addGoogleAnalyticsTag(htmlStr) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let gaTag = 'HDLmGAWsiTag_' + HDLmWebsiteImprover.getGmtStamp();
    let gaScript = '<script>' +
                   '(function() {' +
                   '  var tagValue = "' + gaTag + '";' +
                   '  if (typeof gtag === "function") {' +
                   '    gtag("event", tagValue, { "event_category": "HDLmGAWsiTag", "event_label": tagValue });' +
                   '  }' +
                   '  else if (Array.isArray(window.dataLayer)) {' +
                   '    window.dataLayer.push({ "event": tagValue, "event_label": tagValue });' +
                   '  }' +
                   '})();' +
                   '</script>';
    let bodyCloseRegex = /<\/body>/i;
    if (bodyCloseRegex.test(htmlStr))
      return htmlStr.replace(bodyCloseRegex, gaScript + '</body>');
    let headCloseRegex = /<\/head>/i;
    if (headCloseRegex.test(htmlStr))
      return htmlStr.replace(headCloseRegex, gaScript + '</head>');
    return htmlStr + gaScript;
  }
  /* Add a beforeunload event listener to the window */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebsiteImprover.beforeUnloadDone(event);
    });
  }
  /* Handle the beforeunload event */
  static beforeUnloadDone(event) {
    if (HDLmWebsiteImprover.beforeUnloadResolveFunction != null)
      HDLmWebsiteImprover.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build the outer improvements JSON object. If an outer object was
     read from the file system, its Created value and its improvements are
     kept. A new improvement that exactly matches an existing improvement
     only updates the Last Modified values of that improvement. */
  static buildImprovementsObject(existingObj, newImprovements) {
    let nowStr = new Date().toISOString();
    let createdStr = nowStr;
    let improvementsArray = [];
    if (existingObj != null &&
        typeof(existingObj) == 'object' &&
        Array.isArray(existingObj['Improvements'])) {
      if (typeof(existingObj['Created']) == 'string')
        createdStr = existingObj['Created'];
      improvementsArray = existingObj['Improvements'];
    }
    for (let oneImprovement of newImprovements) {
      let foundImprovement = improvementsArray.find(function(oldImprovement) {
        return oldImprovement['What'] == oneImprovement['What'] &&
               oldImprovement['Why'] == oneImprovement['Why'];
      });
      if (foundImprovement != undefined)
        foundImprovement['Last Modified'] = nowStr;
      else
        improvementsArray.push({
          'Version': 1,
          'Created': nowStr,
          'Last Modified': nowStr,
          'What': oneImprovement['What'],
          'Why': oneImprovement['Why']
        });
    }
    return {
      'Version': 1,
      'Created': createdStr,
      'Last Modified': nowStr,
      'Improvements': improvementsArray
    };
  }
  /* Build the relative file-system save path from the path of a URL. Each
     '/' in the path becomes a subfolder. A path that is empty or that ends
     with '/' gets index.html added to it. A last part with no file extension
     gets .html added to it so that it can not conflict with a subfolder. */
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
  /* Build the complete React UI element using HDLmReactSeven */
  static buildUiElement() {
    let headingElement = HDLmReactSeven.buildHeadingElement('h2', headingWsiWIV1['pageText']);
    let urlLabelElement = HDLmReactSeven.buildLabelElement('hdlmUrlInputWsiWIV1',
                                                           helpTextWsiWIV1['url'],
                                                           helpTextWsiWIV1['url']);
    let urlInputElement = HDLmReactSeven.buildInputElement('hdlmUrlInputWsiWIV1',
                                                           HDLmWebsiteImprover.enteredUrlText,
                                                           HDLmWebsiteImprover.handleUrlChange,
                                                           HDLmWebsiteImprover.handleUrlKeyDown,
                                                           helpTextWsiWIV1['url'],
                                                           true);
    let urlDivElement = HDLmReactSeven.putElementsInDiv(0, [urlLabelElement, urlInputElement]);
    let suggestionLabelElement = HDLmReactSeven.buildLabelElement('hdlmSuggestionTextAreaWsiWIV1',
                                                                  helpTextWsiWIV1['suggestion'],
                                                                  helpTextWsiWIV1['suggestion']);
    let suggestionTextAreaElement = HDLmReactSeven.buildTextAreaElement('hdlmSuggestionTextAreaWsiWIV1',
                                                                        HDLmWebsiteImprover.suggestionText,
                                                                        helpTextWsiWIV1['suggestionPlaceholder'],
                                                                        HDLmWebsiteImprover.handleSuggestionChange,
                                                                        6,
                                                                        80,
                                                                        helpTextWsiWIV1['suggestion']);
    let suggestionDivElement = HDLmReactSeven.putElementsInDiv(20, [suggestionLabelElement, suggestionTextAreaElement]);
    let checkboxElement = HDLmReactSeven.buildCheckboxElement('hdlmCreateRuleCheckboxWsiWIV1',
                                                              helpTextWsiWIV1['createRule'],
                                                              HDLmWebsiteImprover.handleCreateRuleChange,
                                                              helpTextWsiWIV1['createRule']);
    let checkboxDivElement = HDLmReactSeven.putElementsInDiv(15, [checkboxElement]);
    let improveDisabled = !HDLmWebsiteImprover.urlValid ||
                          HDLmWebsiteImprover.originalHtml == null ||
                          HDLmWebsiteImprover.isImproving;
    let improveButtonElement = HDLmReactSeven.buildButtonElement('hdlmImproveButtonWsiWIV1',
                                                                 helpTextWsiWIV1['improveButton'],
                                                                 HDLmWebsiteImprover.handleImproveClick,
                                                                 improveDisabled,
                                                                 helpTextWsiWIV1['improveButtonTitle']);
    let directoryHelpElement = HDLmReactSeven.buildTextElement('div',
                                                               { 'style': { 'marginTop': '8px' } },
                                                               helpTextWsiWIV1['directory']);
    let buttonDivElement = HDLmReactSeven.putElementsInDiv(30, [improveButtonElement, directoryHelpElement]);
    let statusElements = [];
    if (HDLmWebsiteImprover.processing)
      statusElements.push(HDLmReactSeven.buildSpinnerElement('hdlmSpinnerWsiWIV1'));
    let statusDivElement = HDLmReactSeven.putElementsInDiv(20, statusElements);
    return HDLmReactSeven.putElementsInFragment([headingElement,
                                                 urlDivElement,
                                                 suggestionDivElement,
                                                 checkboxDivElement,
                                                 buttonDivElement,
                                                 statusDivElement]);
  }
  /* Check if the server is reachable by sending a server-status message
     over HTTPS GET using HDLmAJAX. Returns true if up and false if down. */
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
  /* Display an error message to the user */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Fetch the HTML for a URL. A null value is returned if the HTML
     cannot be fetched or if the URL is not a webpage. */
  static async fetchPageHtml(urlStr) {
    try {
      let responseObj = await fetch(urlStr, { 'method': 'GET' });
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
  /* Walk the path parts and create (or open) each subdirectory under the
     root directory handle. The last directory handle is returned. */
  static async getDirectoryHandleForPath(rootDirectoryHandle, pathParts) {
    let directoryHandle = rootDirectoryHandle;
    for (let onePart of pathParts)
      directoryHandle = await directoryHandle.getDirectoryHandle(onePart, { 'create': true });
    return directoryHandle;
  }
  /* Return the current GMT date and time as YYYYMMDD_HHMMSS */
  static getGmtStamp() {
    let now = new Date();
    let gmtDate = now.getUTCFullYear().toString() +
                  (now.getUTCMonth() + 1).toString().padStart(2, '0') +
                  now.getUTCDate().toString().padStart(2, '0');
    let gmtTime = now.getUTCHours().toString().padStart(2, '0') +
                  now.getUTCMinutes().toString().padStart(2, '0') +
                  now.getUTCSeconds().toString().padStart(2, '0');
    return gmtDate + '_' + gmtTime;
  }
  /* Get the modified website URL. The protocol prefix (and the '://' after
     it), the query string, and the fragment are removed. A path of '/'
     becomes an empty string. */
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
  /* Track changes to the create-rule checkbox */
  static handleCreateRuleChange(event) {
    HDLmWebsiteImprover.createRuleChecked = event.target.checked;
  }
  /* Handle clicks on the Improve button. The directory picker runs first so
     that the click is still allowed to open it. Later clicks are ignored
     until the first click is done. */
  static async handleImproveClick() {
    if (HDLmWebsiteImprover.isImproving)
      return;
    if (!HDLmWebsiteImprover.urlValid || HDLmWebsiteImprover.originalHtml == null)
      return;
    HDLmWebsiteImprover.isImproving = true;
    let startUrl = HDLmWebsiteImprover.originalUrl;
    let startHtml = HDLmWebsiteImprover.originalHtml;
    try {
      let directoryHandle = await HDLmWebsiteImprover.pickDirectory();
      if (directoryHandle == null)
        return;
      HDLmWebsiteImprover.processing = true;
      HDLmWebsiteImprover.renderUi();
      let isoDate = HDLmUtility.getIsoDate();
      let isoTime = HDLmUtility.getIsoTime();
      let origFileName = 'original_webpage_' + isoDate + '_' + isoTime + '.html';
      let origError = await HDLmWebsiteImprover.saveFileToDirectory(directoryHandle,
                                                                    origFileName,
                                                                    startHtml);
      if (origError != null) {
        HDLmWebsiteImprover.displayErrorMessage(origError);
        return;
      }
      let originalWithBase = HDLmWebsiteImprover.addBaseUrl(startHtml, startUrl);
      let origBaseFileName = 'original_webpage_withbase_' + isoDate + '_' + isoTime + '.html';
      let origBaseError = await HDLmWebsiteImprover.saveFileToDirectory(directoryHandle,
                                                                        origBaseFileName,
                                                                        originalWithBase);
      if (origBaseError != null) {
        HDLmWebsiteImprover.displayErrorMessage(origBaseError);
        return;
      }
      await HDLmWebsiteImprover.improveWebsiteAndSave(directoryHandle, startUrl);
    }
    finally {
      HDLmWebsiteImprover.isImproving = false;
      HDLmWebsiteImprover.processing = false;
      HDLmWebsiteImprover.renderUi();
    }
  }
  /* Track changes to the suggestion textarea */
  static handleSuggestionChange(event) {
    HDLmWebsiteImprover.suggestionText = event.target.value;
  }
  /* Track changes to the URL input box and invalidate the prior URL fetch */
  static handleUrlChange(event) {
    HDLmWebsiteImprover.enteredUrlText = event.target.value;
    if (HDLmWebsiteImprover.urlValid || HDLmWebsiteImprover.originalHtml != null) {
      HDLmWebsiteImprover.urlValid = false;
      HDLmWebsiteImprover.originalHtml = null;
      HDLmWebsiteImprover.renderUi();
    }
  }
  /* Validate and fetch the entered URL when the Enter key is pressed */
  static async handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    if (HDLmWebsiteImprover.isFetchingUrl || HDLmWebsiteImprover.isImproving)
      return;
    HDLmWebsiteImprover.isFetchingUrl = true;
    try {
      let normalizedUrl;
      let validationError;
      [normalizedUrl, validationError] = HDLmWebsiteImprover.validateAndNormalizeUrl(event.target.value);
      if (validationError != null) {
        HDLmWebsiteImprover.urlValid = false;
        HDLmWebsiteImprover.originalHtml = null;
        HDLmWebsiteImprover.displayErrorMessage(validationError);
        HDLmWebsiteImprover.renderUi();
        return;
      }
      HDLmWebsiteImprover.enteredUrlText = normalizedUrl;
      event.target.value = normalizedUrl;
      let fetchedHtml = await HDLmWebsiteImprover.fetchPageHtml(normalizedUrl);
      if (fetchedHtml == null || fetchedHtml.trim() == '') {
        HDLmWebsiteImprover.urlValid = false;
        HDLmWebsiteImprover.originalHtml = null;
        HDLmWebsiteImprover.displayErrorMessage('The website ' + normalizedUrl + ' could not be accessed');
        HDLmWebsiteImprover.renderUi();
        return;
      }
      HDLmWebsiteImprover.originalUrl = normalizedUrl;
      HDLmWebsiteImprover.originalHtml = fetchedHtml;
      HDLmWebsiteImprover.urlValid = true;
      HDLmWebsiteImprover.renderUi();
    }
    finally {
      HDLmWebsiteImprover.isFetchingUrl = false;
    }
  }
  /* Improve the website using HDLmAI.openRouterModifyWebsiteV1 and save
     the improved webpages and the improvements in the directory selected
     by the user. Each improved webpage is used (to store a rule, if wanted)
     as soon as it is available. */
  static async improveWebsiteAndSave(directoryHandle, startUrl) {
    let failedCount = 0;
    let aiResult = null;
    try {
      aiResult = await HDLmAI.openRouterModifyWebsiteV1(llmModelStr,
                                                        startUrl,
                                                        HDLmWebsiteImprover.suggestionText.trim(),
                                                        useAIVersionWsiWIV1,
                                                        openRouterChatTemplatesWsiWIV1,
                                                        openRouterResponseFormatTypeJsonObjectWsiWIV1,
                                                        openRouterResponseJsonSchemaImproverWsiWIV1);
    }
    catch (errorObj) {
      console.error(errorObj);
    }
    if (aiResult == null ||
        typeof(aiResult) != 'object' ||
        !Array.isArray(aiResult['improvedSite']) ||
        aiResult['improvedSite'].length == 0) {
      HDLmWebsiteImprover.displayErrorMessage('No improved website was returned for ' + startUrl);
      return;
    }
    let savedUrls = new Set();
    for (let onePage of aiResult['improvedSite']) {
      if (onePage == null ||
          typeof(onePage['path']) != 'string' ||
          typeof(onePage['html']) != 'string' ||
          onePage['html'] == '') {
        failedCount++;
        continue;
      }
      let pageUrl;
      try {
        pageUrl = new URL(onePage['path'], startUrl).href;
      }
      catch (errorObj) {
        console.error(errorObj);
        failedCount++;
        continue;
      }
      let pageModifiedUrl = HDLmWebsiteImprover.getModifiedWebsiteUrl(pageUrl);
      if (savedUrls.has(pageModifiedUrl)) {
        console.log('URL already saved:', pageUrl);
        continue;
      }
      savedUrls.add(pageModifiedUrl);
      let improvedHtml = HDLmWebsiteImprover.addBaseUrl(onePage['html'], pageUrl);
      improvedHtml = HDLmWebsiteImprover.addGoogleAnalyticsTag(improvedHtml);
      /* The rule is created as soon as the improved webpage is available */
      HDLmWebsiteImprover.storeRule(pageUrl, improvedHtml);
      let saveError = await HDLmWebsiteImprover.savePage(directoryHandle, pageUrl, improvedHtml);
      if (saveError != null) {
        console.error(saveError);
        failedCount++;
      }
    }
    let newImprovements = [];
    if (Array.isArray(aiResult['improvements']))
      for (let oneImprovement of aiResult['improvements'])
        if (oneImprovement != null &&
            typeof(oneImprovement['What']) == 'string' &&
            typeof(oneImprovement['Why']) == 'string')
          newImprovements.push(oneImprovement);
    let improvementsError = await HDLmWebsiteImprover.saveImprovements(directoryHandle, newImprovements);
    if (improvementsError != null) {
      console.error(improvementsError);
      failedCount++;
    }
    if (failedCount > 0)
      HDLmWebsiteImprover.displayErrorMessage(failedCount + ' webpage(s) or file(s) could not be improved or saved');
  }
  /* Entry point for the website revenue improver */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebsiteImprover.shouldProgramRun(windowLocationPathName))
      return;
    window.focus();
    let stage = HDLmWebsiteImproverStageTypes.getConfigs;
    HDLmWebsiteImprover.nextStage(stage, null);
  }
  /* Execute stages of the website improver lifecycle */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebsiteImprover.nextStage while loop ${stage}`);
      switch (stage) {
        case HDLmWebsiteImproverStageTypes.getConfigs: {
          let configsObj = await HDLmConfig.getConfigs();
          HDLmConfig.addConfigs(configsObj);
          let localMode;
          let windowLocationHostName = window.location.hostname;
          if (windowLocationHostName != null &&
              windowLocationHostName != undefined &&
              windowLocationHostName.indexOf('t') > 0)
            localMode = false;
          else
            localMode = true;
          HDLmUtility.setProdMode(localMode);
          stage = HDLmWebsiteImproverStageTypes.setTitle;
          break;
        }
        case HDLmWebsiteImproverStageTypes.setTitle: {
          /* The overall page title is intentionally not set */
          stage = HDLmWebsiteImproverStageTypes.checkServerStatus;
          break;
        }
        case HDLmWebsiteImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebsiteImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebsiteImprover.displayErrorMessage(errorText);
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebsiteImproverStageTypes.showWebsiteUi;
          break;
        }
        case HDLmWebsiteImproverStageTypes.showWebsiteUi: {
          HDLmWebsiteImprover.reactRoot = HDLmReactSeven.getRootContainer('leftAndRightPage');
          HDLmWebsiteImprover.renderUi();
          window.focus();
          stage = HDLmWebsiteImproverStageTypes.beforeUnload;
          break;
        }
        case HDLmWebsiteImproverStageTypes.beforeUnload: {
          HDLmWebsiteImprover.beforeUnloadAdd();
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function(resolve, reject) {
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebsiteImprover.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Before unload (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          stage = HDLmWebsiteImproverStageTypes.visibilityChange;
          break;
        }
        case HDLmWebsiteImproverStageTypes.visibilityChange: {
          HDLmWebsiteImprover.visibilityChangeAdd();
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function(resolve, reject) {
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebsiteImprover.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
          visibilityChangePromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Visibility change (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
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
  /* Prompt the user for the directory used to save files. A null value is
     returned if the user does not pick a directory or if the browser does
     not support directory selection. */
  static async pickDirectory() {
    try {
      return await window.showDirectoryPicker({ 'mode': 'readwrite', 'startIn': 'documents' });
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebsiteImprover.displayErrorMessage('Unable to select a directory: ' + errorObj.message);
      }
      return null;
    }
  }
  /* Read the improvements JSON file from the directory selected by the user.
     A null value is returned if the file does not exist or is not valid JSON. */
  static async readImprovementsObject(directoryHandle) {
    try {
      let fileHandle = await directoryHandle.getFileHandle('Improvements.json');
      let fileObj = await fileHandle.getFile();
      return JSON.parse(await fileObj.text());
    }
    catch (errorObj) {
      if (errorObj.name != 'NotFoundError')
        console.error(errorObj);
      return null;
    }
  }
  /* Render the React UI into the active root container */
  static renderUi() {
    if (HDLmWebsiteImprover.reactRoot == null)
      return;
    let uiElement = HDLmWebsiteImprover.buildUiElement();
    HDLmReactSeven.renderReact(HDLmWebsiteImprover.reactRoot, uiElement);
  }
  /* Write a string to a file inside a directory handle. A null value is
     returned if the write worked. Otherwise an error message is returned. */
  static async saveFileToDirectory(directoryHandle, fileName, fileContent) {
    try {
      let fileHandle = await directoryHandle.getFileHandle(fileName, { 'create': true });
      let writable = await fileHandle.createWritable();
      await writable.write(fileContent);
      await writable.close();
      return null;
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'An error occurred while saving ' + fileName + ': ' + errorObj.message;
    }
  }
  /* Save the improvements as JSON in Improvements.json in the directory
     selected by the user. A null value is returned if the save worked.
     Otherwise an error message is returned. */
  static async saveImprovements(directoryHandle, newImprovements) {
    let existingObj = await HDLmWebsiteImprover.readImprovementsObject(directoryHandle);
    let improvementsObj = HDLmWebsiteImprover.buildImprovementsObject(existingObj, newImprovements);
    return await HDLmWebsiteImprover.saveFileToDirectory(directoryHandle,
                                                         'Improvements.json',
                                                         JSON.stringify(improvementsObj, null, 2));
  }
  /* Save one improved webpage in the directory selected by the user.
     Subfolders are created as needed so that the folder tree matches the
     website. A null value is returned if the save worked. Otherwise an
     error message is returned. */
  static async savePage(rootDirectoryHandle, pageUrl, htmlStr) {
    try {
      let relativePath = HDLmWebsiteImprover.buildSaveRelativePath(new URL(pageUrl).pathname);
      let pathParts = relativePath.split('/');
      let fileName = pathParts.pop();
      let targetDirectoryHandle = await HDLmWebsiteImprover.getDirectoryHandleForPath(rootDirectoryHandle, pathParts);
      return await HDLmWebsiteImprover.saveFileToDirectory(targetDirectoryHandle, fileName, htmlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'An error occurred while saving ' + pageUrl + ': ' + errorObj.message;
    }
  }
  /* Determine whether HDLmWebsiteImprover should run for the given pathname */
  static shouldProgramRun(pathName) {
    if (typeof(pathName) != 'string')
      return false;
    let lowerPath = pathName.toLowerCase();
    if (lowerPath.endsWith('index.html'))
      return true;
    if (lowerPath.includes('/websiteimprover'))
      return true;
    return false;
  }
  /* Store a webpage rule for the improved HTML if the create rules checkbox
     is checked. The checkbox works even if no URL was entered. */
  static storeRule(pageUrl, webpageStr) {
    if (!HDLmWebsiteImprover.createRuleChecked)
      return;
    try {
      HDLmHtml.storeWebpageRule({
        'urlStr': pageUrl,
        'webpageStr': webpageStr
      });
    }
    catch (errorObj) {
      console.error(errorObj);
    }
  }
  /* Validate and normalize a user-entered URL string. A protocol is added if
     the URL has none. An array of a URL and an error message is returned. */
  static validateAndNormalizeUrl(rawUrl) {
    if (typeof(rawUrl) != 'string')
      return [null, 'The entered URL is not a string'];
    let trimmedUrl = rawUrl.trim();
    if (trimmedUrl == '')
      return [null, 'Please enter a URL'];
    if (/\s/.test(trimmedUrl))
      return [null, 'The URL contains a blank'];
    let candidateUrl = trimmedUrl;
    if (candidateUrl.startsWith('//'))
      candidateUrl = 'https:' + candidateUrl;
    else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidateUrl))
      candidateUrl = 'https://' + candidateUrl;
    let urlObj = null;
    try {
      urlObj = new URL(candidateUrl);
    }
    catch (errorObj) {
      return [null, 'Invalid URL: ' + errorObj.message];
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return [null, 'Invalid URL protocol: ' + urlObj.protocol];
    let hostName = urlObj.hostname;
    if (hostName == null || hostName == '')
      return [null, 'Invalid URL host name'];
    if (hostName != 'localhost' && !hostName.startsWith('[')) {
      if (!hostName.includes('.'))
        return [null, 'Invalid URL host name: ' + hostName];
      for (let label of hostName.split('.')) {
        if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(label))
          return [null, 'Invalid URL host name: ' + hostName];
      }
    }
    urlObj.hash = '';
    return [urlObj.href, null];
  }
  /* Add a visibilitychange event listener to the window */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebsiteImprover.visibilityChangeDone(event);
    });
  }
  /* Handle visibilitychange events */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebsiteImprover.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebsiteImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebsiteImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebsiteImprover.visibilityChangeHiddenCount > HDLmWebsiteImprover.visibilityChangeVisibleCount &&
        HDLmWebsiteImprover.visibilityChangeResolveFunction != null)
      HDLmWebsiteImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
HDLmWebsiteImprover.beforeUnloadResolveFunction = null;
HDLmWebsiteImprover.createRuleChecked = false;
HDLmWebsiteImprover.enteredUrlText = '';
HDLmWebsiteImprover.isFetchingUrl = false;
HDLmWebsiteImprover.isImproving = false;
HDLmWebsiteImprover.originalHtml = null;
HDLmWebsiteImprover.originalUrl = '';
HDLmWebsiteImprover.processing = false;
HDLmWebsiteImprover.reactRoot = null;
HDLmWebsiteImprover.suggestionText = '';
HDLmWebsiteImprover.urlValid = false;
HDLmWebsiteImprover.visibilityChangeHiddenCount = 0;
HDLmWebsiteImprover.visibilityChangeResolveFunction = null;
HDLmWebsiteImprover.visibilityChangeVisibleCount = 0;
