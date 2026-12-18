/**
 * HDLmWebsiteOffersAdder short summary.
 *
 * HDLmWebsiteOffersAdder description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
let useAIVersionWsoWIV1 = 'openRouterWsoWIV1';
const headingWsoWIV1 = {
  'pageText': 'Site Offers Adder'
};
const helpTextWsoWIV1 = {
  'url': 'Enter URL (of website) to add offers to',
  'suggestion': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the site offers adder',
  'createRule': 'Create rules for the modified pages',
  'addOffersButton': 'Add Offers',
  'addOffersButtonTitle': 'Convert the original website into the modified website',
  'directory': 'Enter a directory where webpages will be saved'
};
const openRouterChatTemplatesWsoWIV1 = {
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
const openRouterResponseFormatTypeJsonObjectWsoWIV1 = {
  'type': 'json_object'
};
const openRouterResponseJsonSchemaOffersAdderWsoWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'websiteOffersAdderSchema',
    'description': 'Schema for a modified website and the list of improvements made to it',
    'strict': true,
    'schema': {
      'type': 'object',
      'properties': {
        'modifiedSite': {
          'type': 'array',
          'description': 'The modified webpages of the website',
          'items': {
            'type': 'object',
            'properties': {
              'path': {
                'type': 'string',
                'description': 'The path of the webpage within the website'
              },
              'html': {
                'type': 'string',
                'description': 'The complete modified HTML document for the webpage'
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
      'required': ['modifiedSite', 'improvements'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebsiteOffersAdder class provides static methods for adding
   offers to a website to increase conversion rates and revenue. The main
   routine is invoked by other code (for example, HDLmMain.js). No instances
   of this class are ever created. */
class HDLmWebsiteOffersAdder {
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
     using HDLmGAWsoTag and the GMT date and time separated by underscores */
  static addGoogleAnalyticsTag(htmlStr) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let gaTag = 'HDLmGAWsoTag_' + HDLmWebsiteOffersAdder.getGmtStamp();
    let gaScript = '<script>' +
                   '(function() {' +
                   '  var tagValue = "' + gaTag + '";' +
                   '  if (typeof gtag === "function") {' +
                   '    gtag("event", tagValue, { "event_category": "HDLmGAWsoTag", "event_label": tagValue });' +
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
      HDLmWebsiteOffersAdder.beforeUnloadDone(event);
    });
  }
  /* Handle the beforeunload event */
  static beforeUnloadDone(event) {
    if (HDLmWebsiteOffersAdder.beforeUnloadResolveFunction != null)
      HDLmWebsiteOffersAdder.beforeUnloadResolveFunction('The browser was closed');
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
  /* Build the complete React UI element using HDLmReactEleven */
  static buildUiElement() {
    let headingElement = HDLmReactEleven.buildHeadingElement('h2', headingWsoWIV1['pageText']);
    let urlLabelElement = HDLmReactEleven.buildLabelElement('hdlmUrlInputWsoWIV1',
                                                            helpTextWsoWIV1['url'],
                                                            helpTextWsoWIV1['url']);
    let urlInputElement = HDLmReactEleven.buildInputElement('hdlmUrlInputWsoWIV1',
                                                            HDLmWebsiteOffersAdder.enteredUrlText,
                                                            HDLmWebsiteOffersAdder.handleUrlChange,
                                                            HDLmWebsiteOffersAdder.handleUrlKeyDown,
                                                            helpTextWsoWIV1['url'],
                                                            true);
    let urlDivElement = HDLmReactEleven.putElementsInDiv(0, [urlLabelElement, urlInputElement]);
    let suggestionLabelElement = HDLmReactEleven.buildLabelElement('hdlmSuggestionTextAreaWsoWIV1',
                                                                   helpTextWsoWIV1['suggestion'],
                                                                   helpTextWsoWIV1['suggestion']);
    let suggestionTextAreaElement = HDLmReactEleven.buildTextAreaElement('hdlmSuggestionTextAreaWsoWIV1',
                                                                         HDLmWebsiteOffersAdder.suggestionText,
                                                                         helpTextWsoWIV1['suggestionPlaceholder'],
                                                                         HDLmWebsiteOffersAdder.handleSuggestionChange,
                                                                         6,
                                                                         80,
                                                                         helpTextWsoWIV1['suggestion']);
    let suggestionDivElement = HDLmReactEleven.putElementsInDiv(20, [suggestionLabelElement, suggestionTextAreaElement]);
    let checkboxElement = HDLmReactEleven.buildCheckboxElement('hdlmCreateRuleCheckboxWsoWIV1',
                                                               helpTextWsoWIV1['createRule'],
                                                               HDLmWebsiteOffersAdder.handleCreateRuleChange,
                                                               helpTextWsoWIV1['createRule']);
    let checkboxDivElement = HDLmReactEleven.putElementsInDiv(15, [checkboxElement]);
    let addOffersDisabled = !HDLmWebsiteOffersAdder.urlValid ||
                            HDLmWebsiteOffersAdder.originalHtml == null ||
                            HDLmWebsiteOffersAdder.isAddingOffers;
    let addOffersButtonElement = HDLmReactEleven.buildButtonElement('hdlmAddOffersButtonWsoWIV1',
                                                                    helpTextWsoWIV1['addOffersButton'],
                                                                    HDLmWebsiteOffersAdder.handleAddOffersClick,
                                                                    addOffersDisabled,
                                                                    helpTextWsoWIV1['addOffersButtonTitle']);
    let directoryHelpElement = HDLmReactEleven.buildTextElement('div',
                                                                { 'style': { 'marginTop': '8px' } },
                                                                helpTextWsoWIV1['directory']);
    let buttonDivElement = HDLmReactEleven.putElementsInDiv(30, [addOffersButtonElement, directoryHelpElement]);
    let statusElements = [];
    if (HDLmWebsiteOffersAdder.processing)
      statusElements.push(HDLmReactEleven.buildSpinnerElement('hdlmSpinnerWsoWIV1'));
    let statusDivElement = HDLmReactEleven.putElementsInDiv(20, statusElements);
    return HDLmReactEleven.putElementsInFragment([headingElement,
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
        console.log('HDLmWebsiteOffersAdder.fetchPageHtml: status = ' + responseObj.status + ' for ' + urlStr);
        return null;
      }
      let contentType = responseObj.headers.get('content-type');
      if (contentType != null && !contentType.toLowerCase().includes('html')) {
        console.log('HDLmWebsiteOffersAdder.fetchPageHtml: content type = ' + contentType + ' for ' + urlStr);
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
  /* Handle clicks on the Add Offers button. The directory picker runs first
     so that the click is still allowed to open it. Later clicks are ignored
     until the first click is done. */
  static async handleAddOffersClick() {
    if (HDLmWebsiteOffersAdder.isAddingOffers)
      return;
    if (!HDLmWebsiteOffersAdder.urlValid || HDLmWebsiteOffersAdder.originalHtml == null)
      return;
    HDLmWebsiteOffersAdder.isAddingOffers = true;
    let startUrl = HDLmWebsiteOffersAdder.originalUrl;
    let startHtml = HDLmWebsiteOffersAdder.originalHtml;
    try {
      let directoryHandle = await HDLmWebsiteOffersAdder.pickDirectory();
      if (directoryHandle == null)
        return;
      HDLmWebsiteOffersAdder.processing = true;
      HDLmWebsiteOffersAdder.renderUi();
      let isoDate = HDLmUtility.getIsoDate();
      let isoTime = HDLmUtility.getIsoTime();
      let origFileName = 'original_webpage_' + isoDate + '_' + isoTime + '.html';
      let origError = await HDLmWebsiteOffersAdder.saveFileToDirectory(directoryHandle,
                                                                       origFileName,
                                                                       startHtml);
      if (origError != null) {
        HDLmWebsiteOffersAdder.displayErrorMessage(origError);
        return;
      }
      let originalWithBase = HDLmWebsiteOffersAdder.addBaseUrl(startHtml, startUrl);
      let origBaseFileName = 'original_webpage_withbase_' + isoDate + '_' + isoTime + '.html';
      let origBaseError = await HDLmWebsiteOffersAdder.saveFileToDirectory(directoryHandle,
                                                                           origBaseFileName,
                                                                           originalWithBase);
      if (origBaseError != null) {
        HDLmWebsiteOffersAdder.displayErrorMessage(origBaseError);
        return;
      }
      await HDLmWebsiteOffersAdder.modifyWebsiteAndSave(directoryHandle, startUrl);
    }
    finally {
      HDLmWebsiteOffersAdder.isAddingOffers = false;
      HDLmWebsiteOffersAdder.processing = false;
      HDLmWebsiteOffersAdder.renderUi();
    }
  }
  /* Track changes to the create-rule checkbox */
  static handleCreateRuleChange(event) {
    HDLmWebsiteOffersAdder.createRuleChecked = event.target.checked;
  }
  /* Track changes to the suggestion textarea */
  static handleSuggestionChange(event) {
    HDLmWebsiteOffersAdder.suggestionText = event.target.value;
  }
  /* Track changes to the URL input box and invalidate the prior URL fetch */
  static handleUrlChange(event) {
    HDLmWebsiteOffersAdder.enteredUrlText = event.target.value;
    if (HDLmWebsiteOffersAdder.urlValid || HDLmWebsiteOffersAdder.originalHtml != null) {
      HDLmWebsiteOffersAdder.urlValid = false;
      HDLmWebsiteOffersAdder.originalHtml = null;
      HDLmWebsiteOffersAdder.renderUi();
    }
  }
  /* Validate and fetch the entered URL when the Enter key is pressed */
  static async handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    if (HDLmWebsiteOffersAdder.isFetchingUrl || HDLmWebsiteOffersAdder.isAddingOffers)
      return;
    HDLmWebsiteOffersAdder.isFetchingUrl = true;
    try {
      let normalizedUrl;
      let validationError;
      [normalizedUrl, validationError] = HDLmWebsiteOffersAdder.validateAndNormalizeUrl(event.target.value);
      if (validationError != null) {
        HDLmWebsiteOffersAdder.urlValid = false;
        HDLmWebsiteOffersAdder.originalHtml = null;
        HDLmWebsiteOffersAdder.displayErrorMessage(validationError);
        HDLmWebsiteOffersAdder.renderUi();
        return;
      }
      HDLmWebsiteOffersAdder.enteredUrlText = normalizedUrl;
      event.target.value = normalizedUrl;
      let fetchedHtml = await HDLmWebsiteOffersAdder.fetchPageHtml(normalizedUrl);
      if (fetchedHtml == null || fetchedHtml.trim() == '') {
        HDLmWebsiteOffersAdder.urlValid = false;
        HDLmWebsiteOffersAdder.originalHtml = null;
        HDLmWebsiteOffersAdder.displayErrorMessage('The website ' + normalizedUrl + ' could not be accessed');
        HDLmWebsiteOffersAdder.renderUi();
        return;
      }
      HDLmWebsiteOffersAdder.originalUrl = normalizedUrl;
      HDLmWebsiteOffersAdder.originalHtml = fetchedHtml;
      HDLmWebsiteOffersAdder.urlValid = true;
      HDLmWebsiteOffersAdder.renderUi();
    }
    finally {
      HDLmWebsiteOffersAdder.isFetchingUrl = false;
    }
  }
  /* Entry point for the website offers adder */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebsiteOffersAdder.shouldProgramRun(windowLocationPathName))
      return;
    window.focus();
    let stage = HDLmWebsiteOffersAdderStageTypes.getConfigs;
    HDLmWebsiteOffersAdder.nextStage(stage, null);
  }
  /* Modify the website using HDLmAI.openRouterImproveWebsiteV1 and save
     the modified webpages and the improvements in the directory selected
     by the user. Each modified webpage is used (to store a rule, if wanted)
     as soon as it is available. */
  static async modifyWebsiteAndSave(directoryHandle, startUrl) {
    let failedCount = 0;
    let aiResult = null;
    try {
      aiResult = await HDLmAI.openRouterImproveWebsiteV1(startUrl,
                                                         HDLmWebsiteOffersAdder.suggestionText.trim(),
                                                         useAIVersionWsoWIV1,
                                                         openRouterChatTemplatesWsoWIV1,
                                                         openRouterResponseFormatTypeJsonObjectWsoWIV1,
                                                         openRouterResponseJsonSchemaOffersAdderWsoWIV1);
    }
    catch (errorObj) {
      console.error(errorObj);
    }
    if (aiResult == null ||
        typeof(aiResult) != 'object' ||
        !Array.isArray(aiResult['modifiedSite']) ||
        aiResult['modifiedSite'].length == 0) {
      HDLmWebsiteOffersAdder.displayErrorMessage('No modified website was returned for ' + startUrl);
      return;
    }
    let savedUrls = new Set();
    for (let onePage of aiResult['modifiedSite']) {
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
      let pageModifiedUrl = HDLmWebsiteOffersAdder.getModifiedWebsiteUrl(pageUrl);
      if (savedUrls.has(pageModifiedUrl)) {
        console.log('URL already saved:', pageUrl);
        continue;
      }
      savedUrls.add(pageModifiedUrl);
      let modifiedHtml = HDLmWebsiteOffersAdder.addBaseUrl(onePage['html'], pageUrl);
      modifiedHtml = HDLmWebsiteOffersAdder.addGoogleAnalyticsTag(modifiedHtml);
      /* The rule is created as soon as the modified webpage is available */
      HDLmWebsiteOffersAdder.storeRule(pageUrl, modifiedHtml);
      let saveError = await HDLmWebsiteOffersAdder.savePage(directoryHandle, pageUrl, modifiedHtml);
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
    let improvementsError = await HDLmWebsiteOffersAdder.saveImprovements(directoryHandle, newImprovements);
    if (improvementsError != null) {
      console.error(improvementsError);
      failedCount++;
    }
    if (failedCount > 0)
      HDLmWebsiteOffersAdder.displayErrorMessage(failedCount + ' webpage(s) or file(s) could not be modified or saved');
  }
  /* Execute stages of the website offers adder lifecycle */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebsiteOffersAdder.nextStage while loop ${stage}`);
      switch (stage) {
        case HDLmWebsiteOffersAdderStageTypes.getConfigs: {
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
          stage = HDLmWebsiteOffersAdderStageTypes.setTitle;
          break;
        }
        case HDLmWebsiteOffersAdderStageTypes.setTitle: {
          /* The overall page title is intentionally not set */
          stage = HDLmWebsiteOffersAdderStageTypes.checkServerStatus;
          break;
        }
        case HDLmWebsiteOffersAdderStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebsiteOffersAdder.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebsiteOffersAdder.displayErrorMessage(errorText);
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebsiteOffersAdderStageTypes.showWebsiteUi;
          break;
        }
        case HDLmWebsiteOffersAdderStageTypes.showWebsiteUi: {
          HDLmWebsiteOffersAdder.reactRoot = HDLmReactEleven.getRootContainer('leftAndRightPage');
          HDLmWebsiteOffersAdder.renderUi();
          window.focus();
          stage = HDLmWebsiteOffersAdderStageTypes.beforeUnload;
          break;
        }
        case HDLmWebsiteOffersAdderStageTypes.beforeUnload: {
          HDLmWebsiteOffersAdder.beforeUnloadAdd();
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function(resolve, reject) {
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebsiteOffersAdder.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Before unload (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          stage = HDLmWebsiteOffersAdderStageTypes.visibilityChange;
          break;
        }
        case HDLmWebsiteOffersAdderStageTypes.visibilityChange: {
          HDLmWebsiteOffersAdder.visibilityChangeAdd();
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function(resolve, reject) {
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebsiteOffersAdder.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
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
        HDLmWebsiteOffersAdder.displayErrorMessage('Unable to select a directory: ' + errorObj.message);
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
    if (HDLmWebsiteOffersAdder.reactRoot == null)
      return;
    let uiElement = HDLmWebsiteOffersAdder.buildUiElement();
    HDLmReactEleven.renderReact(HDLmWebsiteOffersAdder.reactRoot, uiElement);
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
    let existingObj = await HDLmWebsiteOffersAdder.readImprovementsObject(directoryHandle);
    let improvementsObj = HDLmWebsiteOffersAdder.buildImprovementsObject(existingObj, newImprovements);
    return await HDLmWebsiteOffersAdder.saveFileToDirectory(directoryHandle,
                                                            'Improvements.json',
                                                            JSON.stringify(improvementsObj, null, 2));
  }
  /* Save one modified webpage in the directory selected by the user.
     Subfolders are created as needed so that the folder tree matches the
     website. A null value is returned if the save worked. Otherwise an
     error message is returned. */
  static async savePage(rootDirectoryHandle, pageUrl, htmlStr) {
    try {
      let relativePath = HDLmWebsiteOffersAdder.buildSaveRelativePath(new URL(pageUrl).pathname);
      let pathParts = relativePath.split('/');
      let fileName = pathParts.pop();
      let targetDirectoryHandle = await HDLmWebsiteOffersAdder.getDirectoryHandleForPath(rootDirectoryHandle, pathParts);
      return await HDLmWebsiteOffersAdder.saveFileToDirectory(targetDirectoryHandle, fileName, htmlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'An error occurred while saving ' + pageUrl + ': ' + errorObj.message;
    }
  }
  /* Determine whether HDLmWebsiteOffersAdder should run for the given pathname */
  static shouldProgramRun(pathName) {
    if (typeof(pathName) != 'string')
      return false;
    let lowerPath = pathName.toLowerCase();
    if (lowerPath.endsWith('index.html'))
      return true;
    if (lowerPath.includes('/websiteoffersadder'))
      return true;
    return false;
  }
  /* Store a webpage rule for the modified HTML if the create rules checkbox
     is checked. The checkbox works even if no URL was entered. */
  static storeRule(pageUrl, webpageStr) {
    if (!HDLmWebsiteOffersAdder.createRuleChecked)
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
      HDLmWebsiteOffersAdder.visibilityChangeDone(event);
    });
  }
  /* Handle visibilitychange events */
  static visibilityChangeDone(event) {
    if (document.visibilityState == 'hidden')
      HDLmWebsiteOffersAdder.visibilityChangeHiddenCount++;
    if (document.visibilityState == 'visible')
      HDLmWebsiteOffersAdder.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden' &&
        HDLmWebsiteOffersAdder.visibilityChangeHiddenCount > 1 &&
        HDLmWebsiteOffersAdder.visibilityChangeHiddenCount > HDLmWebsiteOffersAdder.visibilityChangeVisibleCount &&
        HDLmWebsiteOffersAdder.visibilityChangeResolveFunction != null)
      HDLmWebsiteOffersAdder.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
HDLmWebsiteOffersAdder.beforeUnloadResolveFunction = null;
HDLmWebsiteOffersAdder.createRuleChecked = false;
HDLmWebsiteOffersAdder.enteredUrlText = '';
HDLmWebsiteOffersAdder.isAddingOffers = false;
HDLmWebsiteOffersAdder.isFetchingUrl = false;
HDLmWebsiteOffersAdder.originalHtml = null;
HDLmWebsiteOffersAdder.originalUrl = '';
HDLmWebsiteOffersAdder.processing = false;
HDLmWebsiteOffersAdder.reactRoot = null;
HDLmWebsiteOffersAdder.suggestionText = '';
HDLmWebsiteOffersAdder.urlValid = false;
HDLmWebsiteOffersAdder.visibilityChangeHiddenCount = 0;
HDLmWebsiteOffersAdder.visibilityChangeResolveFunction = null;
HDLmWebsiteOffersAdder.visibilityChangeVisibleCount = 0;
