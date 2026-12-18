/**
 * HDLmWebpagesImprover short summary.
 *
 * HDLmWebpagesImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
let useAIVersionWpsWIV1 = 'openRouterWpsWIV1';
const headingWpsWIV1 = {
  'pageText': 'Pages Revenue Improver'
};
const helpTextWpsWIV1 = {
  'url': 'Enter URL (of website) to improve',
  'suggestion': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the pages revenue improver',
  'createRule': 'Create rules for the updated pages',
  'progress': 'URLs processed',
  'improveButton': 'Improve',
  'improveButtonTitle': 'Convert the webpages of the original website into improved webpages',
  'directory': 'Enter a directory where webpages will be saved'
};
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
const openRouterResponseFormatTypeJsonObjectWpsWIV1 = {
  'type': 'json_object'
};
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
          'description': 'The complete improved HTML document'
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
                'description': 'Why the change will increase conversion rates and revenue'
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
/* The HDLmWebpagesImprover class provides static methods for improving
   all of the webpages of a website to increase conversion rates and revenue.
   The main routine is invoked by other code (for example, HDLmMain.js).
   No instances of this class are ever created. */
class HDLmWebpagesImprover {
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
     using HDLmGAWpsTag and the GMT date and time separated by underscores */
  static addGoogleAnalyticsTag(htmlStr) {
    if (typeof(htmlStr) != 'string')
      return htmlStr;
    let gaTag = 'HDLmGAWpsTag_' + HDLmWebpagesImprover.getGmtStamp();
    let gaScript = '<script>' +
                   '(function() {' +
                   '  var tagValue = "' + gaTag + '";' +
                   '  if (typeof gtag === "function") {' +
                   '    gtag("event", tagValue, { "event_category": "HDLmGAWpsTag", "event_label": tagValue });' +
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
      HDLmWebpagesImprover.beforeUnloadDone(event);
    });
  }
  /* Handle the beforeunload event */
  static beforeUnloadDone(event) {
    if (HDLmWebpagesImprover.beforeUnloadResolveFunction != null)
      HDLmWebpagesImprover.beforeUnloadResolveFunction('The browser was closed');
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
  /* Build the complete React UI element using HDLmReactSix */
  static buildUiElement() {
    let headingElement = HDLmReactSix.buildHeadingElement('h2', headingWpsWIV1['pageText']);
    let urlLabelElement = HDLmReactSix.buildLabelElement('hdlmUrlInputWpsWIV1',
                                                         helpTextWpsWIV1['url'],
                                                         helpTextWpsWIV1['url']);
    let urlInputElement = HDLmReactSix.buildInputElement('hdlmUrlInputWpsWIV1',
                                                         HDLmWebpagesImprover.enteredUrlText,
                                                         HDLmWebpagesImprover.handleUrlChange,
                                                         HDLmWebpagesImprover.handleUrlKeyDown,
                                                         helpTextWpsWIV1['url'],
                                                         true);
    let urlDivElement = HDLmReactSix.putElementsInDiv(0, [urlLabelElement, urlInputElement]);
    let suggestionLabelElement = HDLmReactSix.buildLabelElement('hdlmSuggestionTextAreaWpsWIV1',
                                                                helpTextWpsWIV1['suggestion'],
                                                                helpTextWpsWIV1['suggestion']);
    let suggestionTextAreaElement = HDLmReactSix.buildTextAreaElement('hdlmSuggestionTextAreaWpsWIV1',
                                                                      HDLmWebpagesImprover.suggestionText,
                                                                      helpTextWpsWIV1['suggestionPlaceholder'],
                                                                      HDLmWebpagesImprover.handleSuggestionChange,
                                                                      6,
                                                                      80,
                                                                      helpTextWpsWIV1['suggestion']);
    let suggestionDivElement = HDLmReactSix.putElementsInDiv(20, [suggestionLabelElement, suggestionTextAreaElement]);
    let checkboxElement = HDLmReactSix.buildCheckboxElement('hdlmCreateRuleCheckboxWpsWIV1',
                                                            helpTextWpsWIV1['createRule'],
                                                            HDLmWebpagesImprover.handleCreateRuleChange,
                                                            helpTextWpsWIV1['createRule']);
    let checkboxDivElement = HDLmReactSix.putElementsInDiv(15, [checkboxElement]);
    let progressElements = [HDLmReactSix.buildProgressElement('hdlmProgressWpsWIV1',
                                                              helpTextWpsWIV1['progress'],
                                                              HDLmWebpagesImprover.getProgressFraction())];
    if (HDLmWebpagesImprover.urlValid &&
        HDLmWebpagesImprover.originalHtml != null &&
        HDLmWebpagesImprover.improveStarted &&
        HDLmWebpagesImprover.totalCount > 0)
      progressElements.push(HDLmReactSix.buildTextElement('div',
                                                          { 'style': { 'marginTop': '4px' } },
                                                          HDLmWebpagesImprover.processedCount + ' of ' + HDLmWebpagesImprover.totalCount + ' processed'));
    let progressDivElement = HDLmReactSix.putElementsInDiv(15, progressElements);
    let improveDisabled = !HDLmWebpagesImprover.urlValid ||
                          HDLmWebpagesImprover.originalHtml == null ||
                          HDLmWebpagesImprover.isImproving;
    let improveButtonElement = HDLmReactSix.buildButtonElement('hdlmImproveButtonWpsWIV1',
                                                               helpTextWpsWIV1['improveButton'],
                                                               HDLmWebpagesImprover.handleImproveClick,
                                                               improveDisabled,
                                                               helpTextWpsWIV1['improveButtonTitle']);
    let directoryHelpElement = HDLmReactSix.buildTextElement('div',
                                                             { 'style': { 'marginTop': '8px' } },
                                                             helpTextWpsWIV1['directory']);
    let buttonDivElement = HDLmReactSix.putElementsInDiv(30, [improveButtonElement, directoryHelpElement]);
    let statusElements = [];
    if (HDLmWebpagesImprover.processing) {
      statusElements.push(HDLmReactSix.buildSpinnerElement('hdlmSpinnerWpsWIV1'));
      statusElements.push(HDLmReactSix.buildTextElement('div',
                                                        { 'style': { 'marginTop': '10px' } },
                                                        'Processing URL ' + HDLmWebpagesImprover.currentNumber + ' of ' + HDLmWebpagesImprover.totalCount));
    }
    let statusDivElement = HDLmReactSix.putElementsInDiv(20, statusElements);
    return HDLmReactSix.putElementsInFragment([headingElement,
                                               urlDivElement,
                                               suggestionDivElement,
                                               checkboxDivElement,
                                               progressDivElement,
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
  /* Return the number of URLs (processed and unprocessed) */
  static getProcessingTotal() {
    return HDLmWebpagesImprover.totalCount;
  }
  /* Return the fraction (zero to one) of all of the URLs that have been
     processed. This includes a guess at how much of the current URL is done
     based on how long the prior URLs took. The first URL has no history, so
     the guess for the first URL is zero. */
  static getProgressFraction() {
    let totalCount = HDLmWebpagesImprover.getProcessingTotal();
    if (totalCount <= 0)
      return 0;
    let currentGuess = 0;
    let durations = HDLmWebpagesImprover.processDurations;
    if (HDLmWebpagesImprover.processing && durations.length > 0) {
      let averageMillis = durations.reduce((sumValue, durationValue) => sumValue + durationValue, 0) / durations.length;
      if (averageMillis > 0)
        currentGuess = Math.min(1.0, (Date.now() - HDLmWebpagesImprover.processStartMillis) / averageMillis);
    }
    return Math.min(1.0, (HDLmWebpagesImprover.processedCount + currentGuess) / totalCount);
  }
  /* Scan a webpage for links to other webpages of the same website. An array
     of URLs (without query strings or fragments) is returned. */
  static getUrlsFromHtml(htmlStr, pageUrl) {
    let urlList = [];
    let pageUrlObj;
    try {
      pageUrlObj = new URL(pageUrl);
    }
    catch (errorObj) {
      return urlList;
    }
    let htmlDoc = new DOMParser().parseFromString(htmlStr, 'text/html');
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
      /* Links to other types of files (such as images) are ignored */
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
  /* Track changes to the create-rule checkbox */
  static handleCreateRuleChange(event) {
    HDLmWebpagesImprover.createRuleChecked = event.target.checked;
  }
  /* Handle clicks on the Improve button. The directory picker runs first so
     that the click is still allowed to open it. Later clicks are ignored
     until the first click is done. */
  static async handleImproveClick() {
    if (HDLmWebpagesImprover.isImproving)
      return;
    if (!HDLmWebpagesImprover.urlValid || HDLmWebpagesImprover.originalHtml == null)
      return;
    HDLmWebpagesImprover.isImproving = true;
    let startUrl = HDLmWebpagesImprover.originalUrl;
    let startHtml = HDLmWebpagesImprover.originalHtml;
    try {
      let directoryHandle = await HDLmWebpagesImprover.pickDirectory();
      if (directoryHandle == null)
        return;
      HDLmWebpagesImprover.resetProgress();
      HDLmWebpagesImprover.improveStarted = true;
      HDLmWebpagesImprover.renderUi();
      let isoDate = HDLmUtility.getIsoDate();
      let isoTime = HDLmUtility.getIsoTime();
      let origFileName = 'original_webpage_' + isoDate + '_' + isoTime + '.html';
      let origError = await HDLmWebpagesImprover.saveFileToDirectory(directoryHandle,
                                                                     origFileName,
                                                                     startHtml);
      if (origError != null) {
        HDLmWebpagesImprover.displayErrorMessage(origError);
        return;
      }
      let originalWithBase = HDLmWebpagesImprover.addBaseUrl(startHtml, startUrl);
      let origBaseFileName = 'original_webpage_withbase_' + isoDate + '_' + isoTime + '.html';
      let origBaseError = await HDLmWebpagesImprover.saveFileToDirectory(directoryHandle,
                                                                         origBaseFileName,
                                                                         originalWithBase);
      if (origBaseError != null) {
        HDLmWebpagesImprover.displayErrorMessage(origBaseError);
        return;
      }
      await HDLmWebpagesImprover.improveWebsiteAndSave(directoryHandle, startUrl, startHtml);
    }
    finally {
      HDLmWebpagesImprover.isImproving = false;
      HDLmWebpagesImprover.processing = false;
      HDLmWebpagesImprover.renderUi();
    }
  }
  /* Track changes to the suggestion textarea */
  static handleSuggestionChange(event) {
    HDLmWebpagesImprover.suggestionText = event.target.value;
  }
  /* Track changes to the URL input box and invalidate the prior URL fetch */
  static handleUrlChange(event) {
    HDLmWebpagesImprover.enteredUrlText = event.target.value;
    if (HDLmWebpagesImprover.urlValid || HDLmWebpagesImprover.originalHtml != null) {
      HDLmWebpagesImprover.urlValid = false;
      HDLmWebpagesImprover.originalHtml = null;
      if (!HDLmWebpagesImprover.isImproving)
        HDLmWebpagesImprover.resetProgress();
      HDLmWebpagesImprover.renderUi();
    }
  }
  /* Validate and fetch the entered URL when the Enter key is pressed */
  static async handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    if (HDLmWebpagesImprover.isFetchingUrl || HDLmWebpagesImprover.isImproving)
      return;
    HDLmWebpagesImprover.isFetchingUrl = true;
    try {
      let normalizedUrl;
      let validationError;
      [normalizedUrl, validationError] = HDLmWebpagesImprover.validateAndNormalizeUrl(event.target.value);
      if (validationError != null) {
        HDLmWebpagesImprover.urlValid = false;
        HDLmWebpagesImprover.originalHtml = null;
        HDLmWebpagesImprover.displayErrorMessage(validationError);
        HDLmWebpagesImprover.renderUi();
        return;
      }
      HDLmWebpagesImprover.enteredUrlText = normalizedUrl;
      event.target.value = normalizedUrl;
      let fetchedHtml = await HDLmWebpagesImprover.fetchPageHtml(normalizedUrl);
      if (fetchedHtml == null || fetchedHtml.trim() == '') {
        HDLmWebpagesImprover.urlValid = false;
        HDLmWebpagesImprover.originalHtml = null;
        HDLmWebpagesImprover.displayErrorMessage('The webpage ' + normalizedUrl + ' could not be fetched');
        HDLmWebpagesImprover.renderUi();
        return;
      }
      HDLmWebpagesImprover.originalUrl = normalizedUrl;
      HDLmWebpagesImprover.originalHtml = fetchedHtml;
      HDLmWebpagesImprover.urlValid = true;
      HDLmWebpagesImprover.resetProgress();
      HDLmWebpagesImprover.renderUi();
    }
    finally {
      HDLmWebpagesImprover.isFetchingUrl = false;
    }
  }
  /* Improve each webpage of the website and immediately save each improved
     webpage in the directory selected by the user. The webpages to improve
     are kept in a list (queue). Each webpage is scanned for links to more
     webpages and each webpage is removed from the list after it is improved. */
  static async improveWebsiteAndSave(directoryHandle, startUrl, startHtml) {
    let failedCount = 0;
    let urlQueue = [startUrl];
    let queuedUrls = new Set([HDLmWebpagesImprover.getModifiedWebsiteUrl(startUrl)]);
    let processedUrls = new Set();
    HDLmWebpagesImprover.processing = true;
    HDLmWebpagesImprover.totalCount = 1;
    HDLmWebpagesImprover.renderUi();
    let progressTimer = setInterval(() => HDLmWebpagesImprover.renderUi(), 500);
    try {
      while (urlQueue.length > 0) {
        let pageUrl = urlQueue[0];
        let pageModifiedUrl = HDLmWebpagesImprover.getModifiedWebsiteUrl(pageUrl);
        HDLmWebpagesImprover.currentNumber = HDLmWebpagesImprover.processedCount + 1;
        HDLmWebpagesImprover.totalCount = HDLmWebpagesImprover.processedCount + urlQueue.length;
        HDLmWebpagesImprover.processStartMillis = Date.now();
        HDLmWebpagesImprover.renderUi();
        let originalHtml = startHtml;
        if (pageUrl != startUrl)
          originalHtml = await HDLmWebpagesImprover.fetchPageHtml(pageUrl);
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
          HDLmWebpagesImprover.totalCount = HDLmWebpagesImprover.processedCount + urlQueue.length;
          HDLmWebpagesImprover.renderUi();
          try {
            let aiResult = await HDLmAI.openRouterModifyWebpageV1(pageUrl,
                                                                  originalHtml,
                                                                  HDLmWebpagesImprover.suggestionText.trim(),
                                                                  useAIVersionWpsWIV1,
                                                                  openRouterChatTemplatesWpsWIV1,
                                                                  openRouterResponseFormatTypeJsonObjectWpsWIV1,
                                                                  openRouterResponseJsonSchemaImproverWpsWIV1,
                                                                  '',
                                                                  '');
            if (aiResult != null &&
                typeof(aiResult) == 'object' &&
                typeof(aiResult['improvedHtml']) == 'string' &&
                aiResult['improvedHtml'] != '') {
              improvedHtml = HDLmWebpagesImprover.addBaseUrl(aiResult['improvedHtml'], pageUrl);
              improvedHtml = HDLmWebpagesImprover.addGoogleAnalyticsTag(improvedHtml);
            }
            else
              console.error('No improved HTML returned for ' + pageUrl);
          }
          catch (errorObj) {
            console.error(errorObj);
          }
        }
        if (improvedHtml != null) {
          /* The rule is created as soon as the improved webpage is available */
          HDLmWebpagesImprover.storeRule(pageUrl, improvedHtml);
          let saveError = await HDLmWebpagesImprover.savePage(directoryHandle, pageUrl, improvedHtml);
          if (saveError != null) {
            console.error(saveError);
            failedCount++;
          }
        }
        else
          failedCount++;
        urlQueue.shift();
        queuedUrls.delete(pageModifiedUrl);
        processedUrls.add(pageModifiedUrl);
        HDLmWebpagesImprover.processDurations.push(Date.now() - HDLmWebpagesImprover.processStartMillis);
        HDLmWebpagesImprover.processedCount++;
        HDLmWebpagesImprover.totalCount = HDLmWebpagesImprover.processedCount + urlQueue.length;
        HDLmWebpagesImprover.renderUi();
      }
    }
    finally {
      clearInterval(progressTimer);
      HDLmWebpagesImprover.processing = false;
      HDLmWebpagesImprover.renderUi();
    }
    if (failedCount > 0)
      HDLmWebpagesImprover.displayErrorMessage(failedCount + ' webpage(s) could not be improved or saved');
  }
  /* Entry point for the webpages revenue improver */
  static main() {
    let windowLocationPathName = window.location.pathname;
    if (!HDLmWebpagesImprover.shouldProgramRun(windowLocationPathName))
      return;
    window.focus();
    let stage = HDLmWebpagesImproverStageTypes.getConfigs;
    HDLmWebpagesImprover.nextStage(stage, null);
  }
  /* Execute stages of the webpages improver lifecycle */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    while (nextStageLoop) {
      if (HDLmUtility.isVscode())
        console.log(`In HDLmWebpagesImprover.nextStage while loop ${stage}`);
      switch (stage) {
        case HDLmWebpagesImproverStageTypes.getConfigs: {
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
          stage = HDLmWebpagesImproverStageTypes.setTitle;
          break;
        }
        case HDLmWebpagesImproverStageTypes.setTitle: {
          /* The overall page title is intentionally not set */
          stage = HDLmWebpagesImproverStageTypes.checkServerStatus;
          break;
        }
        case HDLmWebpagesImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpagesImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebpagesImprover.displayErrorMessage(errorText);
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpagesImproverStageTypes.showWebpagesUi;
          break;
        }
        case HDLmWebpagesImproverStageTypes.showWebpagesUi: {
          HDLmWebpagesImprover.reactRoot = HDLmReactSix.getRootContainer('leftAndRightPage');
          HDLmWebpagesImprover.renderUi();
          window.focus();
          stage = HDLmWebpagesImproverStageTypes.beforeUnload;
          break;
        }
        case HDLmWebpagesImproverStageTypes.beforeUnload: {
          HDLmWebpagesImprover.beforeUnloadAdd();
          let beforeUnloadResolveFunction;
          let beforeUnloadPromise = new Promise(function(resolve, reject) {
            beforeUnloadResolveFunction = resolve;
          });
          HDLmWebpagesImprover.beforeUnloadResolveFunction = beforeUnloadResolveFunction;
          beforeUnloadPromise.then(function(responseText) {
            console.log(responseText);
          },
          function(error) {
            let errorText = 'Before unload (the promise) was rejected';
            HDLmUtility.setErrorText(errorText);
          });
          stage = HDLmWebpagesImproverStageTypes.visibilityChange;
          break;
        }
        case HDLmWebpagesImproverStageTypes.visibilityChange: {
          HDLmWebpagesImprover.visibilityChangeAdd();
          let visibilityChangeResolveFunction;
          let visibilityChangePromise = new Promise(function(resolve, reject) {
            visibilityChangeResolveFunction = resolve;
          });
          HDLmWebpagesImprover.visibilityChangeResolveFunction = visibilityChangeResolveFunction;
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
        HDLmWebpagesImprover.displayErrorMessage('Unable to select a directory: ' + errorObj.message);
      }
      return null;
    }
  }
  /* Render the React UI into the active root container */
  static renderUi() {
    if (HDLmWebpagesImprover.reactRoot == null)
      return;
    let uiElement = HDLmWebpagesImprover.buildUiElement();
    HDLmReactSix.renderReact(HDLmWebpagesImprover.reactRoot, uiElement);
  }
  /* Reset all of the progress information */
  static resetProgress() {
    HDLmWebpagesImprover.currentNumber = 0;
    HDLmWebpagesImprover.improveStarted = false;
    HDLmWebpagesImprover.processDurations = [];
    HDLmWebpagesImprover.processedCount = 0;
    HDLmWebpagesImprover.processStartMillis = 0;
    HDLmWebpagesImprover.processing = false;
    HDLmWebpagesImprover.totalCount = 0;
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
  /* Save one improved webpage in the directory selected by the user.
     Subfolders are created as needed so that the folder tree matches the
     website. A null value is returned if the save worked. Otherwise an
     error message is returned. */
  static async savePage(rootDirectoryHandle, pageUrl, htmlStr) {
    try {
      let relativePath = HDLmWebpagesImprover.buildSaveRelativePath(new URL(pageUrl).pathname);
      let pathParts = relativePath.split('/');
      let fileName = pathParts.pop();
      let targetDirectoryHandle = await HDLmWebpagesImprover.getDirectoryHandleForPath(rootDirectoryHandle, pathParts);
      return await HDLmWebpagesImprover.saveFileToDirectory(targetDirectoryHandle, fileName, htmlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'An error occurred while saving ' + pageUrl + ': ' + errorObj.message;
    }
  }
  /* Determine whether HDLmWebpagesImprover should run for the given pathname */
  static shouldProgramRun(pathName) {
    if (typeof(pathName) != 'string')
      return false;
    let lowerPath = pathName.toLowerCase();
    if (lowerPath.endsWith('index.html'))
      return true;
    if (lowerPath.includes('/webpagesimprover'))
      return true;
    return false;
  }
  /* Store a webpage rule for the improved HTML if the create rules checkbox
     is checked. The checkbox works even if no URL was entered. */
  static storeRule(pageUrl, webpageStr) {
    if (!HDLmWebpagesImprover.createRuleChecked)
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
      HDLmWebpagesImprover.visibilityChangeDone(event);
    });
  }
  /* Handle visibilitychange events */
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
HDLmWebpagesImprover.beforeUnloadResolveFunction = null;
HDLmWebpagesImprover.createRuleChecked = false;
HDLmWebpagesImprover.currentNumber = 0;
HDLmWebpagesImprover.enteredUrlText = '';
HDLmWebpagesImprover.improveStarted = false;
HDLmWebpagesImprover.isFetchingUrl = false;
HDLmWebpagesImprover.isImproving = false;
HDLmWebpagesImprover.originalHtml = null;
HDLmWebpagesImprover.originalUrl = '';
HDLmWebpagesImprover.processDurations = [];
HDLmWebpagesImprover.processedCount = 0;
HDLmWebpagesImprover.processStartMillis = 0;
HDLmWebpagesImprover.processing = false;
HDLmWebpagesImprover.reactRoot = null;
HDLmWebpagesImprover.suggestionText = '';
HDLmWebpagesImprover.totalCount = 0;
HDLmWebpagesImprover.urlValid = false;
HDLmWebpagesImprover.visibilityChangeHiddenCount = 0;
HDLmWebpagesImprover.visibilityChangeResolveFunction = null;
HDLmWebpagesImprover.visibilityChangeVisibleCount = 0;
