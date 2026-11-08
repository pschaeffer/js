/**
 * HDLmWebpageImpsImprover short summary.
 *
 * HDLmWebpageImpsImprover description.
 *
 * @version 1.0
 * @author Peter
 */
"use strict";
/* The following string controls what type and version of the AI code
   is used by the webpage improvements improver. */
let useAIVersionWimWIV1 = 'openRouterWimWIV1';
/* The headings, prompts, and labels used by the webpage improvements 
   improver are set below. They are in this object so that they can be 
   easily accessed and changed if needed. */
const headingWimWIV1 = {
  'pageText': 'Page Revenue Improver Improvements',
  'urlPrompt': 'Enter URL to improve',
  'suggestionPrompt': 'Suggestion (optional)',
  'suggestionPlaceholder': 'Enter a suggestion for the page revenue improver improvements',
  'createRulePrompt': 'Create rules for the improved pages',
  'improveButton': 'Improve (generate HTML)',
  'saveHtmlButton': 'Save (generated HTML)',
  'saveImprovementsButton': 'Save (improvements)',
  'loadImprovementsButton': 'Load (improvements)',
  'noImprovements': 'No improvements so far',
  'progressPrompt': 'Improvements processed',
  'yes': 'Yes',
  'not': 'Not',
  'delete': 'Delete',
  'improvement': 'Improvement',
  'wanted': 'wanted'
};
/* The help text is set below. The help text is shown as a tooltip. */
const helpTextWimWIV1 = {
  'url': 'Enter the URL of the webpage to improve and press the Enter key. ' +
         'The webpage is shown in another browser tab.',
  'suggestion': 'A suggestion is a short text phrase that describes how ' +
                'you would like the webpage to be improved.',
  'createRule': 'If this box is checked, a rule is created for each ' +
                'improved webpage after the webpage has been improved.',
  'directory': 'Enter a directory where improved webpages will be saved',
  'improve': 'Create an improved version of the webpage and a list ' +
             'of the improvements that were made. Then apply each of the ' +
             'improvements, one at a time, to the original webpage.',
  'progress': 'The fraction of the improvements that have been processed.',
  'saveHtml': 'Save the improved webpage.',
  'saveImprovements': 'Save the list of improvements to a file.',
  'loadImprovements': 'Load a list of improvements from a file and ' +
                      'merge the improvements with the existing improvements.'
};
/* The chat templates used by the webpage improvements improver are 
   set below. */
const openRouterChatTemplatesWimWIV1 = {
  'context': 'You are an expert at improving webpages to increase conversion rates and revenue.\n' +
             'Copy everything from the old HTML to the generated HTML by default unless a change is made.\n' +
             'The copy must include CSS, links, images, and scripts, if they were present in the original HTML.\n' +
             'Return the complete improved HTML and a list of improvements made, each with a What field and a Why field and a Hash field.\n' +
             'If the Desired changes field is empty, devise some improvements on your own while considering the content of the Undesired changes field.\n' +
             'If the Desired changes field is not empty, do not devise further improvements on your own and instead use only the Desired changes field while considering the Undesired changes field.\n' +
             'If the User suggestion is empty, ignore it.\n' +
             'For each improvement, create a hash code using the DJB2 algorithm, starting with 5381, hash the What and Why values together, convert the result to hexadecimal, and include the HDLmClass prefix in the Hash value.\n' +
             'Mark changed HTML by adding a class with the exact hash value that includes the HDLmClass prefix.\n' +
             '\n',
  'webpageServer': 'Please improve the passed HTML to increase conversion rates ' +
                   'and revenue.\n' +
                   'Return the complete improved HTML and a list ' +
                   'of improvements made, each with a What field and a Why field and a Hash field.\n' +
                   '\n' +
                   'HTML:\n' +
                   '{{htmll}}\n' +
                   'User suggestion: {{suggest}}\n' +
                   'Desired changes: ({{desired}})\n' +
                   'Undesired changes: ({{undesired}})\n'
};
/* Build the JSON response format. This response format is 
   used to get JSON output from an LLM. */
const openRouterResponseFormatTypeJsonObjectWimWIV1 = {
  'type': 'json_object'
};
/* Build the JSON schema for the structured output response format.
   The response has the improved HTML and a list of improvements. */
const openRouterResponseJsonSchemaImproverWimWIV1 = {
  'type': 'json_schema',
  'json_schema': {
    'name': 'improverSchema',
    'description': 'Schema for an improved webpage and the list of improvements',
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
                'description': 'Why the change will increase conversion rates and revenue'
              },
              'Hash': {
                'type': 'string',
                'description': 'The DJB2 hash code (in hexadecimal) of the What and Why values with the HDLmClass prefix'
              }
            },
            'required': ['What', 'Why', 'Hash'],
            'additionalProperties': false
          }
        }
      },
      'required': ['improvedHtml', 'improvements'],
      'additionalProperties': false
    }
  }
};
/* The HDLmWebpageImpsImprover class doesn't actually create any objects. 
   It does define a set of static methods that are used to improve a webpage. 
   No instances of this class can ever be created. The improvement process has two phases. In the first phase, the webpage
   is improved and a list of improvements is created. In the second phase, 
   each of the improvements is applied (one at a time) to the original 
   webpage. */
class HDLmWebpageImpsImprover {
  /* Add a base tag right after the head tag of the HTML. The base tag
     makes the relative links in the HTML work. The modified HTML is 
     returned to the caller. */
  static addBaseUrl(htmlStr, currentUrl) {
    let escapedUrl = currentUrl.replace(/&/g, '&amp;')
                               .replace(/"/g, '&quot;')
                               .replace(/</g, '&lt;')
                               .replace(/>/g, '&gt;');
    let baseTag = '<base href="' + escapedUrl + '">';
    let headMatch = htmlStr.match(/<head(\s[^>]*)?>/i);
    if (headMatch != null) {
      let insertPos = headMatch.index + headMatch[0].length;
      return htmlStr.substring(0, insertPos) + baseTag + htmlStr.substring(insertPos);
    }
    /* The HTML has no head section. Build a head section that has the
       base tag. */
    let htmlMatch = htmlStr.match(/<html(\s[^>]*)?>/i);
    if (htmlMatch != null) {
      let insertPos = htmlMatch.index + htmlMatch[0].length;
      return htmlStr.substring(0, insertPos) + '<head>' + baseTag + '</head>' + htmlStr.substring(insertPos);
    }
    return '<head>' + baseTag + '</head>' + htmlStr;
  }
  /* Add code that sends a tag to Google Analytics. The tag has the 
     text HDLmGAWimTag and the current date and GMT time. The modified
     HTML is returned to the caller. */
  static addGaTag(htmlStr) {
    let tagStr = 'HDLmGAWimTag-' + HDLmWebpageImpsImprover.buildGmtDateTime();
    let codeLines = [
      '<script>',
      '(function() {',
      'var tag = "' + tagStr + '";',
      'if (typeof gtag === "function") {',
      'gtag("event", "HDLmGAWimTag", { event_category: "HDLmGAWimTag", event_label: tag });',
      '}',
      '})();',
      '</script>'
    ];
    return HDLmWebpageImpsImprover.insertAtHeadEnd(htmlStr, codeLines.join('\n'));
  }
  /* Add a stylesheet for each improvement and the code that handles 
     inbound messages. The stylesheet makes an improvement flash. Each 
     stylesheet is disabled by the message handling code (not by an attribute 
     in the style header). A 'hilite' message enables a stylesheet and
     a 'normal' message disables a stylesheet. The code is added at the end
     of the head section. This HTML is only used for display. The modified 
     HTML is returned to the caller. */
  static addHighlightCode(htmlStr, improvementsArray) {
    let codeLines = [];
    for (let improvementObj of improvementsArray) {
      let hashStr = improvementObj['Hash'];
      /* The hash is used in a class name and an id. Skip any hash 
         that has unexpected characters. */
      if (typeof(hashStr) != 'string' || /^[A-Za-z0-9_-]+$/.test(hashStr) == false)
        continue;
      codeLines.push('<style id="' + hashStr + 'Style" data-hdlm-improvement="true">');
      codeLines.push('.' + hashStr + ' { animation: ' + hashStr + 'Flash 1s linear infinite; }');
      codeLines.push('@keyframes ' + hashStr + 'Flash {');
      codeLines.push('0% { outline: 4px solid #ff0000; background-color: #ffff00; }');
      codeLines.push('50% { outline: 4px solid #ffffff; background-color: #ffffff; }');
      codeLines.push('100% { outline: 4px solid #ff0000; background-color: #ffff00; }');
      codeLines.push('}');
      codeLines.push('</style>');
    }
    codeLines.push('<script>');
    codeLines.push('(function() {');
    codeLines.push('var styleElements = document.querySelectorAll("style[data-hdlm-improvement]");');
    codeLines.push('for (var i = 0; i < styleElements.length; i++) {');
    codeLines.push('styleElements[i].disabled = true;');
    codeLines.push('}');
    codeLines.push('window.addEventListener("message", function(event) {');
    codeLines.push('if (event.source !== window.opener) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var data = event.data;');
    codeLines.push('if (typeof data !== "string") {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var pos = data.lastIndexOf(" ");');
    codeLines.push('if (pos < 0) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('var hashStr = data.substring(0, pos);');
    codeLines.push('var actionStr = data.substring(pos + 1);');
    codeLines.push('var styleElement = document.getElementById(hashStr + "Style");');
    codeLines.push('if (styleElement == null) {');
    codeLines.push('return;');
    codeLines.push('}');
    codeLines.push('if (actionStr === "hilite") {');
    codeLines.push('styleElement.disabled = false;');
    codeLines.push('}');
    codeLines.push('if (actionStr === "normal") {');
    codeLines.push('styleElement.disabled = true;');
    codeLines.push('}');
    codeLines.push('});');
    codeLines.push('})();');
    codeLines.push('</script>');
    return HDLmWebpageImpsImprover.insertAtHeadEnd(htmlStr, codeLines.join('\n'));
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     unloads the browser. */
  static beforeUnloadAdd() {
    window.addEventListener('beforeunload', (event) => {
      HDLmWebpageImpsImprover.beforeUnloadDone(event);
    });
  }
  /* This routine is called when the user unloads the browser.
     The routine is used to resolve the promise that was created 
     before the user unloaded the browser. */
  static beforeUnloadDone(event) {
    if (HDLmWebpageImpsImprover.beforeUnloadResolveFunction != null)
      HDLmWebpageImpsImprover.beforeUnloadResolveFunction('The browser was closed');
  }
  /* Build a string with the current GMT date and time. The date and 
     time are separated by a dash. The parts of the date and the parts
     of the time are not separated by any character. */
  static buildGmtDateTime() {
    let isoStr = new Date().toISOString();
    let dateStr = isoStr.substring(0, 10).replace(/-/g, '');
    let timeStr = isoStr.substring(11, 19).replace(/:/g, '');
    return dateStr + '-' + timeStr;
  }
  /* Build a string from the 'What' values of the improvements that 
     have the 'Wanted' value passed by the caller. The values are 
     separated by a semicolon. An empty string is returned if no improvement 
     has the 'Wanted' value. */
  static buildImprovementsString(outerObj, wantedValue) {
    if (outerObj == null)
      return '';
    let whatArray = [];
    for (let improvementObj of outerObj['Improvements']) {
      if (improvementObj['Wanted'] === wantedValue)
        whatArray.push(improvementObj['What']);
    }
    return whatArray.join(';');
  }
  /* Build the fraction (from 0.0 to 1.0) of the improvements that have
     been processed. The fraction is the number of improvements that have 
     been completely processed plus a guess of how much of the current 
     improvement is done. The guess is based on how long the prior 
     improvements took. If there are no prior improvements, the guess 
     is zero. */
  static buildProgressFraction(processedCount, totalCount) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    if (totalCount <= 0)
      return 0;
    let currentFraction = 0;
    let durationsArray = stateObj['durations'];
    if (stateObj['processingIndex'] > 0 && durationsArray.length > 0) {
      let durationSum = durationsArray.reduce((sumValue, durationValue) => sumValue + durationValue, 0);
      let durationAverage = durationSum / durationsArray.length;
      if (durationAverage > 0)
        currentFraction = Math.min(1, (Date.now() - stateObj['processingStart']) / durationAverage);
    }
    return Math.min(1, (processedCount + currentFraction) / totalCount);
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
  /* Check if a URL is minimally valid. This routine returns an error
     text message if the URL is not valid. If the URL is valid, then
     this routine returns an empty string. */
  static checkUrlValid(urlStr) {
    let urlObj;
    try {
      urlObj = new URL(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      return errorObj.message;
    }
    if (urlObj.protocol != 'http:' && urlObj.protocol != 'https:')
      return 'The URL must start with http:// or https://';
    let hostNameStr = urlObj.hostname;
    if (hostNameStr == '')
      return 'The URL does not have a host name';
    if (hostNameStr != 'localhost' && hostNameStr.indexOf('.') < 0)
      return 'The host name in the URL is not valid';
    return '';
  }
  /* Delete one improvement. The zero-based index of the improvement
     and the improvement object are passed by the caller. The improvement
     object is used to make sure that the improvement at the index is still
     the improvement that the user selected. That check ensures that an 
     improvement is never deleted twice and that the wrong improvement is
     never deleted. The updated improvements are stored. */
  static deleteImprovementAt(index, improvementObj) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    let outerObj = stateObj['improvementsObj'];
    if (outerObj == null || outerObj['Improvements'][index] !== improvementObj)
      return;
    let updatedObj = HDLmImprovements.deleteImprovement(outerObj, index);
    stateObj['improvementsObj'] = updatedObj;
    HDLmWebpageImpsImprover.storeImprovements(updatedObj);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* This routine displays an error message passed
     to it. The error message is displayed as an
     alert box. */
  static displayErrorMessage(errorMessage) {
    alert(errorMessage);
  }
  /* Get the HTML of the original webpage. A failure is reported by
     throwing an error. There is no need to worry about CORS. */
  static async fetchOriginalHtml(urlStr) {
    let responseObj = await fetch(urlStr, { 'method': 'GET' });
    if (responseObj.ok == false)
      throw new Error('The server replied with status ' + responseObj.status);
    let htmlStr = await responseObj.text();
    return htmlStr;
  }
  /* Check the result returned by the AI routine. An empty string is 
     returned if the result has an improved webpage. Otherwise, an error 
     text message is returned. */
  static getAiErrorText(aiResult) {
    if (aiResult == null)
      return 'The webpage could not be improved';
    if (typeof(aiResult) == 'string')
      return 'The webpage could not be improved (' + aiResult + ')';
    if (typeof(aiResult['improvedHtml']) != 'string' || aiResult['improvedHtml'] == '')
      return 'The improved webpage was not returned';
    return '';
  }
  /* Get the modified website URL. The protocol prefix (including the 
     '://') is removed. A path of '/' is replaced by an empty string. The 
     query string (including the question mark) and the fragment (including
     the pound sign) are removed. */
  static getModifiedWebsiteUrl(urlStr) {
    let urlObj = new URL(urlStr);
    let pathStr = urlObj.pathname;
    if (pathStr == '/')
      pathStr = '';
    return urlObj.host + pathStr;
  }
  /* This routine handles a change in the create rule checkbox. The 
     checkbox works even if a URL has not been entered. */
  static handleCreateRuleChange(event) {
    HDLmWebpageImpsImprover.stateObj['createRule'] = event.target.checked;
    HDLmWebpageImpsImprover.renderUi();
  }
  /* This routine handles a click on the improve button. If improvement
     is already in progress, the click is ignored. */
  static handleImproveClick(event) {
    HDLmWebpageImpsImprover.improveWebpage();
  }
  /* This routine handles a click on an improvement. A message is sent 
     to the improved webpage (the third tab). The message makes the 
     improvement flash. 30 seconds later, a message is sent that makes 
     the improvement normal again. */
  static handleImprovementClick(index, improvementObj) {
    let hashStr = improvementObj['Hash'];
    if (typeof(hashStr) != 'string' || hashStr == '')
      return;
    let timerObj = HDLmWebpageImpsImprover.hiliteTimers;
    if (timerObj[hashStr] != null)
      clearTimeout(timerObj[hashStr]);
    HDLmWebpageImpsImprover.sendHiliteMessage(hashStr, 'hilite');
    timerObj[hashStr] = setTimeout(() => {
      HDLmWebpageImpsImprover.sendHiliteMessage(hashStr, 'normal');
      delete timerObj[hashStr];
    }, 30000);
  }
  /* This routine handles a click on the load improvements button. The
     improvements are loaded from a file and are merged with the existing
     improvements. */
  static async handleLoadClick(event) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    let loadedObj = await HDLmImprovements.loadImprovements();
    if (loadedObj == null)
      return;
    if (Array.isArray(loadedObj['Improvements']) == false) {
      HDLmWebpageImpsImprover.displayErrorMessage('The file does not contain a list of improvements');
      return;
    }
    let mergedObj = HDLmWebpageImpsImprover.mergeImprovements(stateObj['improvementsObj'], loadedObj);
    stateObj['improvementsObj'] = mergedObj;
    HDLmWebpageImpsImprover.storeImprovements(mergedObj);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* This routine handles a key down event in a row of the improvements.
     The delete key deletes the improvement in all cases. */
  static handleRowKeyDown(event, index, improvementObj) {
    if (event.key != 'Delete')
      return;
    event.preventDefault();
    HDLmWebpageImpsImprover.deleteImprovementAt(index, improvementObj);
  }
  /* This routine handles a click on the save generated HTML button. The
     improved HTML from the first phase is saved. If the user already picked
     a directory, then the HTML is saved in that directory. */
  static async handleSaveHtmlClick(event) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    if (stateObj['improvedHtml'] == null)
      return;
    let errorText = await HDLmHtml.saveHtml('improved_webpage', 
                                            stateObj['improvedHtml'], 
                                            stateObj['directoryHandle']);
    if (errorText != null)
      HDLmWebpageImpsImprover.displayErrorMessage(errorText);
  }
  /* This routine handles a click on the save improvements button. */
  static async handleSaveImprovementsClick(event) {
    let outerObj = HDLmWebpageImpsImprover.stateObj['improvementsObj'];
    if (HDLmImprovements.countImprovements(outerObj) == null || 
        HDLmImprovements.countImprovements(outerObj) == 0) {
      HDLmWebpageImpsImprover.displayErrorMessage('There are no improvements to save');
      return;
    }
    try {
      await HDLmImprovements.saveImprovements(outerObj);
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImpsImprover.displayErrorMessage('The improvements could not be saved: ' + errorObj.message);
    }
  }
  /* This routine handles a change in the suggestion text area. The
     suggestion is saved. The text area is not controlled by React. 
     No render is needed. */
  static handleSuggestionChange(event) {
    HDLmWebpageImpsImprover.stateObj['suggestionText'] = event.target.value;
  }
  /* This routine handles a change in the URL input area. The URL is not
     checked until the enter key is pressed. */
  static handleUrlChange(event) {
    HDLmWebpageImpsImprover.stateObj['urlText'] = event.target.value;
    HDLmWebpageImpsImprover.renderUi();
  }
  /* This routine handles a key down event in the URL input area. The 
     URL is only checked when the enter key is pressed. */
  static handleUrlKeyDown(event) {
    if (event.key != 'Enter')
      return;
    event.preventDefault();
    HDLmWebpageImpsImprover.urlEnter(event.target);
  }
  /* This routine handles a change in the wanted value of an improvement.
     The 'Yes' radio button sets the wanted value to true and the 'Not'
     radio button sets the wanted value to false. The timestamps are
     updated and the improvements are stored. */
  static handleWantedChange(index, improvementObj, wantedValue) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    let outerObj = stateObj['improvementsObj'];
    if (outerObj == null || outerObj['Improvements'][index] !== improvementObj)
      return;
    let nowIso = new Date().toISOString();
    improvementObj['Wanted'] = wantedValue;
    improvementObj['Last Modified'] = nowIso;
    outerObj['Last Modified'] = nowIso;
    HDLmWebpageImpsImprover.storeImprovements(outerObj);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* Check if the improve button should be enabled. The button is enabled 
     once a valid URL has been entered, the webpage for the URL has been 
     obtained, and the URL has not been changed since. */
  static improveEnabled() {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    return stateObj['originalHtml'] != null &&
           stateObj['urlStr'] != null &&
           stateObj['urlText'] === stateObj['urlValidatedText'] &&
           stateObj['improving'] == false &&
           stateObj['urlBusy'] == false;
  }
  /* This routine improves the webpage. The first phase gets the improved 
     webpage and the list of improvements from AI. The improved webpage 
     is shown in a new tab. The improvements replace the existing 
     improvements. The second phase applies each improvement, one at a time, 
     to the original webpage. Later clicks are ignored until the first click 
     is done. */
  static async improveWebpage() {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    if (stateObj['improving'] == true || HDLmWebpageImpsImprover.improveEnabled() == false)
      return;
    stateObj['improving'] = true;
    /* The directory is picked first. It must be picked before any 
       await so that the browser still sees the click of the user. */
    let directoryHandle = await HDLmWebpageImpsImprover.pickDirectory();
    if (directoryHandle == null) {
      stateObj['improving'] = false;
      HDLmWebpageImpsImprover.renderUi();
      return;
    }
    stateObj['directoryHandle'] = directoryHandle;
    let urlStr = stateObj['urlStr'];
    let originalHtml = stateObj['originalHtml'];
    /* The original HTML is saved as soon as the directory is known */
    let saveErrorText = await HDLmWebpageImpsImprover.saveOriginalHtml(directoryHandle, originalHtml);
    if (saveErrorText != '') {
      stateObj['improving'] = false;
      HDLmWebpageImpsImprover.renderUi();
      HDLmWebpageImpsImprover.displayErrorMessage(saveErrorText);
      return;
    }
    stateObj['durations'] = [];
    stateObj['improvedHtml'] = null;
    stateObj['processedCount'] = 0;
    stateObj['processingIndex'] = 0;
    stateObj['processingTotal'] = 0;
    HDLmWebpageImpsImprover.renderUi();
    let desiredStr = HDLmWebpageImpsImprover.buildImprovementsString(stateObj['improvementsObj'], true);
    let undesiredStr = HDLmWebpageImpsImprover.buildImprovementsString(stateObj['improvementsObj'], false);
    let aiResult = null;
    try {
      aiResult = await HDLmAI.openRouterModifyWebpageV1(urlStr,
                                                        originalHtml,
                                                        stateObj['suggestionText'],
                                                        useAIVersionWimWIV1,
                                                        openRouterChatTemplatesWimWIV1,
                                                        openRouterResponseFormatTypeJsonObjectWimWIV1,
                                                        openRouterResponseJsonSchemaImproverWimWIV1,
                                                        desiredStr,
                                                        undesiredStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      aiResult = null;
    }
    let errorText = HDLmWebpageImpsImprover.getAiErrorText(aiResult);
    if (errorText != '') {
      stateObj['improving'] = false;
      HDLmWebpageImpsImprover.renderUi();
      HDLmWebpageImpsImprover.displayErrorMessage(errorText);
      return;
    }
    /* The base tag and the Google Analytics tag are added as soon as the 
       improved HTML is available. The result is the HTML that is saved
       and used for rules. */
    let baseHtml = HDLmWebpageImpsImprover.addBaseUrl(aiResult['improvedHtml'], urlStr);
    let improvedHtml = HDLmWebpageImpsImprover.addGaTag(baseHtml);
    /* The new improvements replace the existing improvements, whether or 
       not there were desired changes. All of the new improvements are 
       wanted. The new improvements are stored. */
    let outerObj = HDLmImprovements.buildOuterObject(null);
    let returnedArray = Array.isArray(aiResult['improvements']) ? aiResult['improvements'] : [];
    for (let returnedObj of returnedArray) {
      if (returnedObj == null)
        continue;
      let whatValue = (typeof(returnedObj['What']) == 'string') ? returnedObj['What'] : '';
      let whyValue = (typeof(returnedObj['Why']) == 'string') ? returnedObj['Why'] : '';
      let hashValue = (typeof(returnedObj['Hash']) == 'string') ? returnedObj['Hash'] : '';
      outerObj = HDLmImprovements.possiblyAddImprovement(outerObj, whyValue, whatValue, hashValue);
    }
    stateObj['improvementsObj'] = outerObj;
    HDLmWebpageImpsImprover.storeImprovements(outerObj);
    stateObj['improvedHtml'] = improvedHtml;
    /* The third tab is only created after the improved webpage has
       been returned */
    let displayHtml = HDLmWebpageImpsImprover.addHighlightCode(improvedHtml, outerObj['Improvements']);
    HDLmWebpageImpsImprover.openImprovedTab(displayHtml);
    HDLmWebpageImpsImprover.renderUi();
    if (stateObj['createRule'] == true)
      HDLmWebpageImpsImprover.storeRule(urlStr, improvedHtml);
    /* The second phase uses a copy of the list of improvements so that 
       the number of improvements stays the same while they are processed */
    let improvementsArray = outerObj['Improvements'].slice();
    await HDLmWebpageImpsImprover.processImprovements(urlStr, originalHtml, directoryHandle, improvementsArray);
  }
  /* Insert some text just before the end of the head section ('</head>'). If
     the HTML has no end of head, the text is added to the end of the 
     HTML. The modified HTML is returned to the caller. */
  static insertAtHeadEnd(htmlStr, insertStr) {
    let headEndMatch = htmlStr.match(/<\/head\s*>/i);
    if (headEndMatch == null)
      return htmlStr + insertStr;
    return htmlStr.substring(0, headEndMatch.index) + insertStr + htmlStr.substring(headEndMatch.index);
  }
  /* Provide the main routine */
  static main() {
    /* This routine may have been invoked to improve a webpage or it may
       have been invoked for some other reason. Check if the program 
       should run. */
    let windowLocationPathName = window.location.pathname;
    if (HDLmWebpageImpsImprover.shouldProgramRun(windowLocationPathName) == false)
      return;
    let stage = HDLmWebpageImpsImproverStageTypes.getConfigs;
    HDLmWebpageImpsImprover.nextStage(stage, null);
    return;
  }
  /* Merge the improvements in the source outer object into the target
     outer object. The target outer object may be null. Each improvement 
     is added using the possiblyAddImprovement routine. A new improvement
     keeps the 'Wanted' value that it had in the source. The merged 
     outer object is returned to the caller. */
  static mergeImprovements(targetObj, sourceObj) {
    let mergedObj = targetObj;
    for (let improvementObj of sourceObj['Improvements']) {
      if (improvementObj == null)
        continue;
      let countBefore = HDLmImprovements.countImprovements(mergedObj);
      mergedObj = HDLmImprovements.possiblyAddImprovement(mergedObj,
                                                          improvementObj['Why'],
                                                          improvementObj['What'],
                                                          improvementObj['Hash']);
      let improvementsArray = mergedObj['Improvements'];
      if (HDLmImprovements.countImprovements(mergedObj) > countBefore &&
          typeof(improvementObj['Wanted']) == 'boolean')
        improvementsArray[improvementsArray.length - 1]['Wanted'] = improvementObj['Wanted'];
    }
    return mergedObj;
  }
  /* This function runs the next stage of webpage improvements improver 
     processing. The next stage is determined by many things, not the least 
     of which is whether the prior stage worked or not. */
  static async nextStage(stage, varNext) {
    let nextStageLoop = true;
    /* Loop handling the next stage of processing */
    while (nextStageLoop) {
      /* Check if we are running under VsCode or not. If we are running
         under VsCode, show what stage is running. */
      if (HDLmUtility.isVscode()) 
        console.log(`In HDLmWebpageImpsImprover.nextStage while loop ${stage}`);
      /* Switch on the current stage */
      switch (stage) {
        /* Get the configs */
        case HDLmWebpageImpsImproverStageTypes.getConfigs: {
          /* Get a Promise that will resolve to the configuration settings text.
             The configuration settings are expected to be in JSON format. */
          let configsObj = await HDLmConfig.getConfigs();
          /* Add all of the configuration setting to an object in the
             HDLmConfig module. */
          HDLmConfig.addConfigs(configsObj);
          /* Set either production mode on or off depending on what domain
             name was used to launch this code. Note that under the debugger, 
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
          stage = HDLmWebpageImpsImproverStageTypes.setTitle;
          break;
        }
        /* The overall page title is not set. The header is cleared. */
        case HDLmWebpageImpsImproverStageTypes.setTitle: {
          HDLmUtility.setHeader('');
          stage = HDLmWebpageImpsImproverStageTypes.checkServerStatus;
          break;
        }
        /* Check if the server is reachable before doing any
           additional startup work */
        case HDLmWebpageImpsImproverStageTypes.checkServerStatus: {
          let serverUp = await HDLmWebpageImpsImprover.checkServerStatus();
          if (serverUp == false) {
            let errorText = 'The server is unavailable';
            HDLmWebpageImpsImprover.displayErrorMessage(errorText);
            /* Stop stage processing if the server cannot be reached */
            nextStageLoop = false;
            break;
          }
          stage = HDLmWebpageImpsImproverStageTypes.showWebpageUi;
          break;
        }
        /* Handle the initial web page UI case */
        case HDLmWebpageImpsImproverStageTypes.showWebpageUi: {
          /* Get where the React elements are to be placed */
          HDLmWebpageImpsImprover.reactRoot = HDLmReactEight.getRootContainer('leftAndRightPage');
          HDLmWebpageImpsImprover.renderUi();
          /* Force the first tab to have focus */
          window.focus();
          stage = HDLmWebpageImpsImproverStageTypes.visibilityChange;
          break;
        }
        /* Watch for the user changing the visibility of the browser. The
           stage processing continues with the before unload stage. */
        case HDLmWebpageImpsImproverStageTypes.visibilityChange: {
          /* Add an event listener to the window object. The event
             listener is used to detect when the user changes the
             visibility of the browser. */
          HDLmWebpageImpsImprover.visibilityChangeAdd();
          let visibilityChangePromise = new Promise(function (resolve, reject) {
            /* Save a reference to the resolve function */
            HDLmWebpageImpsImprover.visibilityChangeResolveFunction = resolve;
          });
          /* Wait for a visibility change event */
          visibilityChangePromise.then(function(responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          },
          function(error) {
            HDLmUtility.setErrorText('Visibility change (the promise) was rejected');
          });
          stage = HDLmWebpageImpsImproverStageTypes.beforeUnload;
          break;
        }
        /* Wait for the user to close the browser. This may happen 
           quite soon or it may take a while. */
        case HDLmWebpageImpsImproverStageTypes.beforeUnload: {
          /* Add an event listener to the window object. The event
             listener is used to detect when the user closes the
             browser. */
          HDLmWebpageImpsImprover.beforeUnloadAdd();
          let beforeUnloadPromise = new Promise(function (resolve, reject) {
            /* Save a reference to the resolve function */
            HDLmWebpageImpsImprover.beforeUnloadResolveFunction = resolve;
          });
          /* Wait for a browser close event */
          beforeUnloadPromise.then(function(responseText) {
            if (HDLmUtility.isVscode())
              console.log(responseText);
          },
          function(error) {
            HDLmUtility.setErrorText('Before unload (the promise) was rejected');
          });
          /* Terminate the next stage loop and terminate the switch */
          nextStageLoop = false;
          break;
        }
        /* An unexpected stage ends stage processing */
        default: {
          nextStageLoop = false;
          break;
        }
      }
    }
  }
  /* Normalize the text entered by the user. If the text does not start
     with a protocol, https:// is added. The text is checked. An object
     with an error text (empty if the URL is valid) and the URL is 
     returned to the caller. */
  static normalizeUrl(enteredText) {
    let urlStr = enteredText.trim();
    if (urlStr == '')
      return { 'errorText': 'Please enter the URL of the webpage to improve', 'urlStr': '' };
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(urlStr) == false)
      urlStr = 'https://' + urlStr;
    let errorText = HDLmWebpageImpsImprover.checkUrlValid(urlStr);
    if (errorText != '')
      errorText = 'The URL (' + urlStr + ') is not valid: ' + errorText;
    return { 'errorText': errorText, 'urlStr': urlStr };
  }
  /* Show the improved webpage in a new tab. The improved HTML is
     written directly to the new tab. The new tab is returned to 
     the caller (or null if the new tab could not be created). */
  static openImprovedTab(displayHtml) {
    let thirdTab = window.open('', '_blank');
    if (thirdTab == null) {
      HDLmWebpageImpsImprover.displayErrorMessage('The improved webpage could not be shown in a new browser tab. Allow popups for this site.');
      return null;
    }
    thirdTab.document.open();
    thirdTab.document.write(displayHtml);
    thirdTab.document.close();
    HDLmWebpageImpsImprover.thirdTab = thirdTab;
    return thirdTab;
  }
  /* Show the original webpage (using the URL) in a second tab. The tab
     is reused if it is still open. The opener is cleared so that the
     original webpage can not control this tab. */
  static openOriginalTab(urlStr) {
    let secondTab = HDLmWebpageImpsImprover.secondTab;
    if (secondTab == null || secondTab.closed) {
      secondTab = window.open('', '_blank');
      if (secondTab != null)
        secondTab.opener = null;
    }
    if (secondTab == null) {
      HDLmWebpageImpsImprover.displayErrorMessage('The original webpage could not be shown in a new browser tab. Allow popups for this site.');
      return;
    }
    secondTab.location.href = urlStr;
    HDLmWebpageImpsImprover.secondTab = secondTab;
  }
  /* Prompt the user for the directory used to save files. The directory
     picker starts in the documents folder and has read and write access. 
     The directory handle is returned to the caller. A null value is 
     returned if the directory was not picked. */
  static async pickDirectory() {
    if (typeof(window.showDirectoryPicker) != 'function') {
      HDLmWebpageImpsImprover.displayErrorMessage('This browser can not save files in a directory');
      return null;
    }
    try {
      let directoryHandle = await window.showDirectoryPicker({ 'mode': 'readwrite', 
                                                               'startIn': 'documents' });
      return directoryHandle;
    }
    catch (errorObj) {
      if (errorObj.name != 'AbortError') {
        console.error(errorObj);
        HDLmWebpageImpsImprover.displayErrorMessage('The directory could not be selected: ' + errorObj.message);
      }
      return null;
    }
  }
  /* This routine is the second phase. Each improvement is applied (one at 
     a time) to the original webpage. The 'Undesired changes' value is always 
     empty. The 'Desired changes' value is the current improvement. The 
     improvements returned by AI are ignored. The generated HTML is saved
     in a file in the directory picked by the user. If an improvement fails,
     the remaining improvements are still processed. */
  static async processImprovements(urlStr, originalHtml, directoryHandle, improvementsArray) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    let failedArray = [];
    stateObj['processedCount'] = 0;
    stateObj['processingTotal'] = improvementsArray.length;
    HDLmWebpageImpsImprover.startProgressTimer();
    let index = 0;
    while (index < improvementsArray.length) {
      stateObj['processingIndex'] = index + 1;
      stateObj['processingStart'] = Date.now();
      HDLmWebpageImpsImprover.renderUi();
      let aiResult = null;
      try {
        aiResult = await HDLmAI.openRouterModifyWebpageV1(urlStr,
                                                          originalHtml,
                                                          stateObj['suggestionText'],
                                                          useAIVersionWimWIV1,
                                                          openRouterChatTemplatesWimWIV1,
                                                          openRouterResponseFormatTypeJsonObjectWimWIV1,
                                                          openRouterResponseJsonSchemaImproverWimWIV1,
                                                          improvementsArray[index]['What'],
                                                          '');
      }
      catch (errorObj) {
        console.error(errorObj);
        aiResult = null;
      }
      let errorText = HDLmWebpageImpsImprover.getAiErrorText(aiResult);
      if (errorText == '') {
        let baseHtml = HDLmWebpageImpsImprover.addBaseUrl(aiResult['improvedHtml'], urlStr);
        let pageHtml = HDLmWebpageImpsImprover.addGaTag(baseHtml);
        errorText = await HDLmWebpageImpsImprover.saveProcessedHtml(directoryHandle, index + 1, pageHtml);
        if (errorText == '' && stateObj['createRule'] == true)
          HDLmWebpageImpsImprover.storeRule(urlStr, pageHtml);
      }
      if (errorText != '')
        failedArray.push((index + 1) + ': ' + errorText);
      stateObj['durations'].push(Date.now() - stateObj['processingStart']);
      stateObj['processedCount'] = index + 1;
      index++;
    }
    HDLmWebpageImpsImprover.stopProgressTimer();
    stateObj['improving'] = false;
    stateObj['processingIndex'] = 0;
    HDLmWebpageImpsImprover.renderUi();
    if (failedArray.length > 0)
      HDLmWebpageImpsImprover.displayErrorMessage('Some improvements could not be processed. ' + failedArray.join('; '));
  }
  /* This routine renders the React elements for the first tab. The 
     elements are built from the current state. The routine is called 
     each time the state changes. */
  static renderUi() {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    let improving = stateObj['improving'];
    let headingElement = HDLmReactEight.buildTextElement('h2', null, headingWimWIV1['pageText']);
    let urlElement = HDLmReactEight.buildInputWLabel('urlInput',
                                                     headingWimWIV1['urlPrompt'],
                                                     HDLmWebpageImpsImprover.handleUrlChange,
                                                     HDLmWebpageImpsImprover.handleUrlKeyDown,
                                                     helpTextWimWIV1['url'],
                                                     true);
    let suggestionElement = HDLmReactEight.buildTextAreaWLabel('suggestionInput',
                                                               headingWimWIV1['suggestionPrompt'],
                                                               headingWimWIV1['suggestionPlaceholder'],
                                                               HDLmWebpageImpsImprover.handleSuggestionChange,
                                                               6,
                                                               60,
                                                               helpTextWimWIV1['suggestion']);
    let checkboxElement = HDLmReactEight.buildCheckboxWLabel('createRuleInput',
                                                             headingWimWIV1['createRulePrompt'],
                                                             stateObj['createRule'],
                                                             HDLmWebpageImpsImprover.handleCreateRuleChange,
                                                             helpTextWimWIV1['createRule']);
    /* The total is the number of improvements that are being processed. 
       If improvements are not being processed, the total is the number
       of improvements that exist now (some may have been deleted). */
    let outerObj = stateObj['improvementsObj'];
    let totalCount = (improving && stateObj['processingTotal'] > 0) ? 
                     stateObj['processingTotal'] : 
                     (HDLmImprovements.countImprovements(outerObj) ?? 0);
    let processedCount = Math.min(stateObj['processedCount'], totalCount);
    let fractionValue = HDLmWebpageImpsImprover.buildProgressFraction(processedCount, totalCount);
    /* The processed text is only shown after a valid URL has been used to
       get the original webpage and if there are improvements */
    let countText = null;
    if (stateObj['originalHtml'] != null && totalCount > 0)
      countText = processedCount + ' of ' + totalCount + ' processed';
    let progressElement = HDLmReactEight.buildProgressElement(headingWimWIV1['progressPrompt'],
                                                              fractionValue,
                                                              countText,
                                                              helpTextWimWIV1['progress']);
    let messageElement = null;
    if (stateObj['processingIndex'] > 0)
      messageElement = HDLmReactEight.buildTextElement('div',
                                                       { 'style': { 'marginTop': '16px' } },
                                                       'Processing improvement ' + stateObj['processingIndex'] + ' of ' + totalCount);
    let improveElement = HDLmReactEight.buildButtonElement('improveButton',
                                                           headingWimWIV1['improveButton'],
                                                           HDLmWebpageImpsImprover.handleImproveClick,
                                                           HDLmWebpageImpsImprover.improveEnabled() == false,
                                                           helpTextWimWIV1['improve'] + ' ' + helpTextWimWIV1['directory']);
    let saveHtmlElement = HDLmReactEight.buildButtonElement('saveHtmlButton',
                                                            headingWimWIV1['saveHtmlButton'],
                                                            HDLmWebpageImpsImprover.handleSaveHtmlClick,
                                                            stateObj['improvedHtml'] == null,
                                                            helpTextWimWIV1['saveHtml']);
    let saveImprovementsElement = HDLmReactEight.buildButtonElement('saveImprovementsButton',
                                                                    headingWimWIV1['saveImprovementsButton'],
                                                                    HDLmWebpageImpsImprover.handleSaveImprovementsClick,
                                                                    false,
                                                                    helpTextWimWIV1['saveImprovements']);
    let loadImprovementsElement = HDLmReactEight.buildButtonElement('loadImprovementsButton',
                                                                    headingWimWIV1['loadImprovementsButton'],
                                                                    HDLmWebpageImpsImprover.handleLoadClick,
                                                                    false,
                                                                    helpTextWimWIV1['loadImprovements']);
    let buttonsElement = HDLmReactEight.buildButtonsRowElement([improveElement,
                                                                saveHtmlElement,
                                                                saveImprovementsElement,
                                                                loadImprovementsElement]);
    /* The spinner is shown while waiting for AI */
    let spinnerElement = improving ? HDLmReactEight.buildSpinnerElement() : null;
    let handlersObj = {
      'click': HDLmWebpageImpsImprover.handleImprovementClick,
      'delete': HDLmWebpageImpsImprover.deleteImprovementAt,
      'keyDown': HDLmWebpageImpsImprover.handleRowKeyDown,
      'wantedNot': function(index, improvementObj) {
        HDLmWebpageImpsImprover.handleWantedChange(index, improvementObj, false);
      },
      'wantedYes': function(index, improvementObj) {
        HDLmWebpageImpsImprover.handleWantedChange(index, improvementObj, true);
      }
    };
    let improvementsArray = (outerObj == null) ? null : outerObj['Improvements'];
    let improvementsElement = HDLmReactEight.buildImprovementsElement(improvementsArray,
                                                                      headingWimWIV1,
                                                                      handlersObj);
    let tempFragment = HDLmReactEight.putElementsInFragment([headingElement,
                                                             urlElement,
                                                             suggestionElement,
                                                             checkboxElement,
                                                             progressElement,
                                                             messageElement,
                                                             buttonsElement,
                                                             spinnerElement,
                                                             improvementsElement]);
    HDLmReactEight.renderReact(HDLmWebpageImpsImprover.reactRoot, tempFragment);
  }
  /* Save the original HTML in the directory picked by the user. The file 
     name is 'original_webpage-YYYYMMDD-HHMMSS.html'. An empty string is 
     returned if the HTML was saved. Otherwise, an error text message is 
     returned. */
  static async saveOriginalHtml(directoryHandle, originalHtml) {
    let fileName = 'original_webpage-' + HDLmUtility.getIsoDate() + '-' + HDLmUtility.getIsoTime() + '.html';
    try {
      let fileHandle = await directoryHandle.getFileHandle(fileName, { 'create': true });
      let writable = await fileHandle.createWritable();
      await writable.write(originalHtml);
      await writable.close();
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'The original webpage could not be saved: ' + errorObj.message;
    }
    return '';
  }
  /* Save the HTML created by the second phase in the directory picked by 
     the user. The file name is 'improvement' followed by the number of the 
     improvement, a dash, the current GMT date, a dash, and the current GMT 
     time. The file type is always 'html'. An empty string is returned if 
     the HTML was saved. Otherwise, an error text message is returned. */
  static async saveProcessedHtml(directoryHandle, improvementNumber, pageHtml) {
    let fileName = 'improvement' + improvementNumber + '-' + HDLmWebpageImpsImprover.buildGmtDateTime() + '.html';
    try {
      let fileHandle = await directoryHandle.getFileHandle(fileName, { 'create': true });
      let writable = await fileHandle.createWritable();
      await writable.write(pageHtml);
      await writable.close();
    }
    catch (errorObj) {
      console.error(errorObj);
      return 'The improved webpage could not be saved: ' + errorObj.message;
    }
    return '';
  }
  /* Send a message to the improved webpage (the third tab). The message 
     is the improvement hash code (with the HDLmClass prefix), a blank,
     and the action ('hilite' or 'normal'). */
  static sendHiliteMessage(hashStr, actionStr) {
    let thirdTab = HDLmWebpageImpsImprover.thirdTab;
    if (thirdTab == null || thirdTab.closed)
      return;
    thirdTab.postMessage(hashStr + ' ' + actionStr);
  }
  /* Determine if this program should run. The path name from the window 
     location is passed by the caller. This routine returns true if the 
     program should run and false if it should not. */
  static shouldProgramRun(windowLocationPathName) {
    let pathNameLower = windowLocationPathName.toLowerCase();
    if (pathNameLower.endsWith('index.html'))
      return true;
    if (pathNameLower.includes('/webpageimpsimprover') ||
        pathNameLower.includes('/revenueimproverimps'))
      return true;
    return false;
  }
  /* Start a timer that renders the user interface once each second. The 
     timer keeps the progress bar moving while an improvement is being 
     processed. */
  static startProgressTimer() {
    HDLmWebpageImpsImprover.stopProgressTimer();
    HDLmWebpageImpsImprover.progressTimer = setInterval(() => {
      HDLmWebpageImpsImprover.renderUi();
    }, 1000);
  }
  /* Stop the progress timer (if it is running) */
  static stopProgressTimer() {
    if (HDLmWebpageImpsImprover.progressTimer != null)
      clearInterval(HDLmWebpageImpsImprover.progressTimer);
    HDLmWebpageImpsImprover.progressTimer = null;
  }
  /* Store the improvements in browser storage. The key is built from 
     the modified website URL. Nothing is stored until a URL is known. */
  static storeImprovements(outerObj) {
    let storageSuffix = HDLmWebpageImpsImprover.stateObj['storageSuffix'];
    if (storageSuffix == null)
      return;
    HDLmImprovements.putImprovements(outerObj, storageSuffix);
  }
  /* Create a rule for a webpage. The URL (with the path) and the HTML of
     the webpage are passed by the caller. */
  static storeRule(urlStr, webpageStr) {
    try {
      HDLmHtml.storeWebpageRule({ 'urlStr': urlStr, 'webpageStr': webpageStr });
    }
    catch (errorObj) {
      console.error(errorObj);
      HDLmWebpageImpsImprover.displayErrorMessage('The rule could not be created: ' + errorObj.message);
    }
  }
  /* This routine is called when the user presses the enter key in the URL 
     input area. The URL is checked and the original webpage is obtained. 
     The original webpage is then shown in a second tab. The improvements 
     for the URL are obtained from browser storage. If the URL is not valid 
     or the webpage can not be obtained, the user is told. */
  static async urlEnter(inputElement) {
    let stateObj = HDLmWebpageImpsImprover.stateObj;
    if (stateObj['urlBusy'] == true || stateObj['improving'] == true)
      return;
    let normalResult = HDLmWebpageImpsImprover.normalizeUrl(inputElement.value);
    if (normalResult['errorText'] != '') {
      HDLmWebpageImpsImprover.displayErrorMessage(normalResult['errorText']);
      return;
    }
    let urlStr = normalResult['urlStr'];
    inputElement.value = urlStr;
    stateObj['urlText'] = urlStr;
    stateObj['urlBusy'] = true;
    HDLmWebpageImpsImprover.renderUi();
    let originalHtml;
    try {
      originalHtml = await HDLmWebpageImpsImprover.fetchOriginalHtml(urlStr);
    }
    catch (errorObj) {
      console.error(errorObj);
      stateObj['urlBusy'] = false;
      HDLmWebpageImpsImprover.renderUi();
      HDLmWebpageImpsImprover.displayErrorMessage('The webpage could not be obtained from ' + urlStr + ': ' + errorObj.message);
      return;
    }
    /* Improvements loaded before a URL was known belong to the first URL */
    let storageSuffix = HDLmWebpageImpsImprover.getModifiedWebsiteUrl(urlStr);
    let improvementsObj = HDLmImprovements.getImprovements(storageSuffix);
    let mergedFlag = false;
    if (stateObj['storageSuffix'] == null && 
        HDLmImprovements.countImprovements(stateObj['improvementsObj']) > 0) {
      improvementsObj = HDLmWebpageImpsImprover.mergeImprovements(improvementsObj, stateObj['improvementsObj']);
      mergedFlag = true;
    }
    stateObj['storageSuffix'] = storageSuffix;
    stateObj['improvementsObj'] = improvementsObj;
    if (mergedFlag == true)
      HDLmWebpageImpsImprover.storeImprovements(improvementsObj);
    stateObj['durations'] = [];
    stateObj['improvedHtml'] = null;
    stateObj['originalHtml'] = originalHtml;
    stateObj['processedCount'] = 0;
    stateObj['processingIndex'] = 0;
    stateObj['processingTotal'] = 0;
    stateObj['urlStr'] = urlStr;
    stateObj['urlValidatedText'] = urlStr;
    stateObj['urlBusy'] = false;
    /* The second tab is created as soon as the original webpage is obtained */
    HDLmWebpageImpsImprover.openOriginalTab(urlStr);
    HDLmWebpageImpsImprover.renderUi();
  }
  /* This routine when called, adds an event listener to the window
     object. The event listener is used to detect when the user
     changes the visibility of the browser. */
  static visibilityChangeAdd() {
    window.addEventListener('visibilitychange', (event) => {
      HDLmWebpageImpsImprover.visibilityChangeDone(event);
    });
  }
  /* This routine is called when the user changes the visibility
     of the browser. The routine is used to resolve the promise that
     was created before the user changed the visibility of the browser. */
  static visibilityChangeDone(event) {
    /* Count the number of times the user makes the browser hidden */
    if (document.visibilityState == 'hidden')
      HDLmWebpageImpsImprover.visibilityChangeHiddenCount++;
    /* Count the number of times the user makes the browser visible */
    if (document.visibilityState == 'visible')
      HDLmWebpageImpsImprover.visibilityChangeVisibleCount++;
    if (document.visibilityState == 'hidden'      &&
        HDLmWebpageImpsImprover.visibilityChangeHiddenCount > 1 &&
        HDLmWebpageImpsImprover.visibilityChangeHiddenCount > HDLmWebpageImpsImprover.visibilityChangeVisibleCount &&
        HDLmWebpageImpsImprover.visibilityChangeResolveFunction != null)
      HDLmWebpageImpsImprover.visibilityChangeResolveFunction('The visibility of the browser was hidden');
  }
}
/* The function that resolves the before unload promise */
HDLmWebpageImpsImprover.beforeUnloadResolveFunction = null;
/* The timers that return an improvement to normal. There is one timer
   for each improvement hash. */
HDLmWebpageImpsImprover.hiliteTimers = {};
/* The timer that keeps the progress bar moving */
HDLmWebpageImpsImprover.progressTimer = null;
/* The React root for the first tab */
HDLmWebpageImpsImprover.reactRoot = null;
/* The second tab shows the original webpage */
HDLmWebpageImpsImprover.secondTab = null;
/* The state of the webpage improvements improver. The state is used to 
   build the React elements each time the elements are rendered. */
HDLmWebpageImpsImprover.stateObj = {
  'createRule': false,
  'directoryHandle': null,
  'durations': [],
  'improvedHtml': null,
  'improvementsObj': null,
  'improving': false,
  'originalHtml': null,
  'processedCount': 0,
  'processingIndex': 0,
  'processingStart': 0,
  'processingTotal': 0,
  'storageSuffix': null,
  'suggestionText': '',
  'urlBusy': false,
  'urlStr': null,
  'urlText': '',
  'urlValidatedText': null
};
/* The third tab shows the improved webpage */
HDLmWebpageImpsImprover.thirdTab = null;
/* The counts and function used to handle visibility changes */
HDLmWebpageImpsImprover.visibilityChangeHiddenCount = 0;
HDLmWebpageImpsImprover.visibilityChangeResolveFunction = null;
HDLmWebpageImpsImprover.visibilityChangeVisibleCount = 0;
