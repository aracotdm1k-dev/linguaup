import { build } from './build.js'
import core from './ui-core.js'
import pages from './ui-pages.js'
import tests from './content-tests.js'
import learn from './content-learn.js'
import ai from './ui-ai.js'

// Inglizcha lug'at: kalit — o'zbekcha matn
export default build([...core, ...pages, ...tests, ...learn, ...ai], 2)
