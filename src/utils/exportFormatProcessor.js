/**
 * Export format processor following SOLID principles
 *
 * Single Responsibility: Handles only export format processing
 * Open/Closed: Can be extended with new parameters without modifying existing code
 * Liskov Substitution: Can be replaced with other format processors
 * Interface Segregation: Clean, focused interface
 * Dependency Inversion: Depends on abstractions, not concrete implementations
 */

export class ExportFormatProcessor {
  /**
   * Available format parameters
   */
  static PARAMETERS = {
    ID: "<id>",
    ID_PADDED: "<idp>",
    URL: "<url>",
    URL_ORIGIN: "<urlo>",
    URL_PATH: "<urlp>",
    NAME: "<name>",
  };

  /**
   * Process format template with tab data
   * @param {string} template - Format template string
   * @param {Array} tabs - Array of tab objects
   * @param {Object} options - Processing options
   * @returns {Array} Formatted strings
   */
  static process(template, tabs, options = {}) {
    const { paddingLength = 2 } = options;

    return tabs.map((tab, index) => {
      let formatted = template;

      // Replace placeholders with actual values
      formatted = formatted.replace(/<id>/g, index + 1);
      formatted = formatted.replace(
        /<idp>/g,
        this.padIndex(index + 1, paddingLength)
      );
      formatted = formatted.replace(/<url>/g, tab.url);
      formatted = formatted.replace(/<urlo>/g, this.extractOrigin(tab.url));
      formatted = formatted.replace(/<urlp>/g, this.extractUrlPath(tab.url));
      formatted = formatted.replace(/<name>/g, tab.title || "Untitled");

      return formatted;
    });
  }

  /**
   * Pad index with leading zeros
   * @param {number} index - Index to pad
   * @param {number} length - Target length
   * @returns {string} Padded index string
   */
  static padIndex(index, length = 2) {
    return index.toString().padStart(length, "0");
  }

  /**
   * Extract origin from URL (scheme://host:port)
   * @param {string} url - Full URL
   * @returns {string} Origin
   */
  static extractOrigin(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.origin;
    } catch (error) {
      console.error("Error extracting origin from URL:", url, error);
      return url;
    }
  }

  /**
   * Extract URL path (origin + pathname, without default ports)
   * Example: https://www.example.com:443/products?id=123#reviews
   * Returns: https://www.example.com/products
   * @param {string} url - Full URL
   * @returns {string} URL path (resource identifier)
   */
  static extractUrlPath(url) {
    try {
      const urlObj = new URL(url);
      // Remove default ports (80 for http, 443 for https)
      const protocol = urlObj.protocol; // includes ':'
      const hostname = urlObj.hostname;
      const port = urlObj.port;
      const pathname = urlObj.pathname;

      // Construct without default port
      let base = `${protocol}//${hostname}`;
      if (port && !this.isDefaultPort(protocol, port)) {
        base += `:${port}`;
      }

      return base + pathname;
    } catch (error) {
      console.error("Error extracting URL path from URL:", url, error);
      return url;
    }
  }

  /**
   * Check if port is default for protocol
   * @param {string} protocol - URL protocol (e.g., 'http:', 'https:')
   * @param {string|number} port - Port number
   * @returns {boolean} True if port is default
   */
  static isDefaultPort(protocol, port) {
    const defaultPorts = {
      "http:": 80,
      "https:": 443,
    };
    return defaultPorts[protocol] === parseInt(port, 10);
  }

  /**
   * Get available parameters for format template
   * @returns {Array} Array of parameter objects
   */
  static getAvailableParameters() {
    return [
      {
        key: "<id>",
        description:
          "Numeric ID - Sequential number starting from 1. Example: 1, 2, 3",
      },
      {
        key: "<idp>",
        description:
          "Padded ID - Numeric ID padded with zeros for alignment. Example: 01, 02, 03",
      },
      {
        key: "<url>",
        description:
          "Full URL - Complete URL including scheme, host, path, query, and fragment. Example: https://www.example.com/page?search=test#section",
      },
      {
        key: "<urlo>",
        description:
          "Origin - Scheme, host, and port only (CORS/security standard). Useful for domain-based operations. Example: https://www.example.com",
      },
      {
        key: "<urlp>",
        description:
          "URL Path - Origin plus pathname without query or fragment. Example: https://www.example.com/products/item",
      },
      {
        key: "<name>",
        description:
          "Page Title - Title of the web page or 'Untitled' if no title. Example: GitHub Copilot",
      },
    ];
  }

  /**
   * Get example format templates
   * @returns {Array} Array of example objects
   */
  static getExamples() {
    return [
      {
        name: "Simple URLs",
        format: "<url>",
        example: "https://example.com\nhttps://another.com\nhttps://third.com",
      },
      {
        name: "Markdown Links",
        format: "- [<name>](<url>)",
        example:
          "- [Example Site](https://example.com)\n- [Another Site](https://another.com)\n- [Third Site](https://third.com)",
      },
      {
        name: "Numbered List",
        format: "<id>. <name> - <url>",
        example:
          "1. Example Site - https://example.com\n2. Another Site - https://another.com\n3. Third Site - https://third.com",
      },
      {
        name: "CSV Format",
        format: "<idp>,<name>,<url>",
        example:
          "01,Example Site,https://example.com\n02,Another Site,https://another.com\n03,Third Site,https://third.com",
      },
      {
        name: "Origins Only",
        format: "<urlo>",
        example: "https://example.com\nhttps://another.com\nhttps://third.com",
      },
      {
        name: "Origins with Titles",
        format: "<name> - <urlo>",
        example:
          "Example Site - https://example.com\nAnother Site - https://another.com\nThird Site - https://third.com",
      },
      {
        name: "URL Paths",
        format: "<urlp>",
        example:
          "https://example.com/products\nhttps://another.com/docs/guide\nhttps://third.com/api/v1",
      },
    ];
  }

  /**
   * Validate template format
   * @param {string} template - Template to validate
   * @returns {Object} Validation result
   */
  static validateTemplate(template) {
    if (!template || typeof template !== "string") {
      return { valid: false, error: "Template must be a non-empty string" };
    }

    // Check for valid parameter syntax
    const validParams = Object.values(this.PARAMETERS);
    const paramRegex = /<[^>]+>/g;
    const foundParams = template.match(paramRegex) || [];

    const invalidParams = foundParams.filter(
      (param) => !validParams.includes(param)
    );
    if (invalidParams.length > 0) {
      return {
        valid: false,
        error: `Invalid parameters: ${invalidParams.join(", ")}`,
      };
    }

    return { valid: true };
  }
}

/**
 * Export format factory for creating processor instances
 */
export class ExportFormatFactory {
  /**
   * Creates a new format processor instance
   * @returns {ExportFormatProcessor} New processor instance
   */
  static create() {
    return new ExportFormatProcessor();
  }

  /**
   * Creates a processor with predefined options
   * @param {Object} options - Processing options
   * @returns {Object} Processor with bound options
   */
  static createWithOptions(options = {}) {
    return {
      process: (template, tabs) =>
        ExportFormatProcessor.process(template, tabs, options),
      validate: (template) => ExportFormatProcessor.validateTemplate(template),
      getParameters: () => ExportFormatProcessor.getAvailableParameters(),
      getExamples: () => ExportFormatProcessor.getExamples(),
    };
  }
}
