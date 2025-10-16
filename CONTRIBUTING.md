# Contributing to Heta Extension

Thank you for your interest in contributing to Heta Extension! 🎉

## How to Contribute

### Reporting Bugs

If you find a bug:

1. Check [Issues](../../issues) to see if the bug has already been reported
2. If not, create a new issue with:
   - Clear description of the bug
   - Steps to reproduce
   - Expected behavior vs actual behavior
   - Screenshots if available
   - Browser version & OS

### Suggesting Features

1. Check [CHANGELOG.md](./CHANGELOG.md) to see if the feature is in the roadmap
2. Create a new issue with the "enhancement" label
3. Describe the feature and use case
4. Explain why this feature would be useful

### Pull Requests

1. Fork the repo
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Create a Pull Request

### Development Setup

```bash
# Clone repo
git clone https://github.com/yourusername/heta.git
cd heta

# Install dependencies
npm install

# Run dev server
npm run dev

# Build
npm run build
```

### Coding Standards

- Use React hooks
- Component names: PascalCase
- Function names: camelCase
- File names: PascalCase for components, camelCase for utilities
- Comments: English or Vietnamese are both fine
- Indentation: 2 spaces

### Testing

Before submitting a PR:

1. Test all features manually
2. Check console for errors
3. Test on both Chrome and Edge
4. Verify the build works: `npm run build`

### Commit Messages

Format:

```
type: short description

Longer description if needed
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting, styling
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

Examples:

```
feat: add export profiles feature
fix: resolve batch size validation issue
docs: update USAGE.md with new examples
```

## Code of Conduct

- Respect everyone
- Provide constructive feedback
- Focus on the code, not the person

## Questions?

Have questions? Create an issue with the "question" label

Thank you for contributing! 🚀
