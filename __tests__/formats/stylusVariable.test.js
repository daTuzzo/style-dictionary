import { expect } from 'chai';
import formats from '../../lib/common/formats.js';
import createFormatArgs from '../../lib/utils/createFormatArgs.js';
import { convertTokenData } from '../../lib/utils/convertTokenData.js';
import { formats as fileFormats } from '../../lib/enums/index.js';

const { stylusVariables } = fileFormats;

const file = {
  destination: 'output.stylus',
  format: stylusVariables,
  name: 'foo',
};

const propertyName = 'color-base-red-400';
const propertyValue = '#EF5350';

const tokens = {
  color: {
    base: {
      red: {
        400: {
          name: propertyName,
          value: propertyValue,
          original: {
            value: propertyValue,
          },
          path: ['color', 'base', 'red', '400'],
        },
      },
    },
  },
};

const format = formats[stylusVariables];

describe('formats', () => {
  describe(stylusVariables, () => {
    it('should have a valid stylus syntax and match snapshot', async () => {
      const result = format(
        createFormatArgs({
          dictionary: { tokens, allTokens: convertTokenData(tokens, { output: 'array' }) },
          file,
          platform: {},
        }),
        {},
        file,
      );
      expect(result).to.matchSnapshot(1);
    });

    function formatAlias(platformOptions, fileOptions = {}) {
      const tokensWithAlias = {
        ...tokens,
        alias: {
          name: 'alias',
          path: ['alias'],
          value: propertyValue,
          original: { value: '{color.base.red.400}' },
        },
      };
      return format(
        createFormatArgs({
          dictionary: {
            tokens: tokensWithAlias,
            allTokens: convertTokenData(tokensWithAlias, { output: 'array' }),
          },
          file: { ...file, options: fileOptions },
          platform: { options: platformOptions },
        }),
      );
    }

    it('should output references when enabled on the file', async () => {
      const result = await formatAlias({}, { outputReferences: true });
      expect(result).to.include('$alias= $color-base-red-400;');
    });

    it('should inherit outputReferences from the platform', async () => {
      const result = await formatAlias({ outputReferences: true });
      expect(result).to.include('$alias= $color-base-red-400;');
    });

    it('should let the file disable references enabled on the platform', async () => {
      const result = await formatAlias({ outputReferences: true }, { outputReferences: false });
      expect(result).to.include('$alias= #EF5350;');
    });

    it('should resolve the alias when the platform callback returns false', async () => {
      const result = await formatAlias({ outputReferences: () => false });
      expect(result).to.include('$alias= #EF5350;');
    });
  });
});
