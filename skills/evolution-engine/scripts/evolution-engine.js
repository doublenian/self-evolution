/**
 * Evolution Engine - Core Self-Evolving Skill System
 *
 * This module provides the core functionality for skills to evolve themselves
 * through performance monitoring, variant generation, and data-driven optimization.
 */

const fs = require('fs').promises;
const path = require('path');

class EvolutionEngine {
  constructor(config = {}) {
    this.skillsDir = config.skillsDir || './skills';
    this.config = {
      minSamplesBeforeEvolution: config.minSamplesBeforeEvolution || 20,
      minImprovementThreshold: config.minImprovementThreshold || 0.1,
      maxVariants: config.maxVariants || 3,
      autoRollback: config.autoRollback !== false,
      requireApproval: config.requireApproval !== false,
      ...config
    };
  }

  /**
   * Initialize evolution tracking for a skill
   */
  async initSkill(skillName) {
    const skillPath = path.join(this.skillsDir, skillName);
    const metaPath = path.join(skillPath, 'meta.json');

    try {
      await fs.access(metaPath);
      const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
      console.log(`✓ Skill "${skillName}" already initialized at v${meta.version}`);
      return meta;
    } catch {
      // Create new meta.json
      const meta = {
        name: skillName,
        version: '1.0.0',
        created_at: new Date().toISOString(),
        metrics: this.getEmptyMetrics(),
        patterns: {},
        evolution_history: [],
        evolution_config: this.config,
        learning_data: {
          successful_examples: [],
          failed_examples: [],
          user_edits: []
        }
      };

      await fs.writeFile(metaPath, JSON.stringify(meta, null, 2));
      console.log(`✓ Initialized skill "${skillName}" at v${meta.version}`);
      return meta;
    }
  }

  /**
   * Record an execution with its outcome
   */
  async recordExecution(skillName, result) {
    const meta = await this.getSkillMeta(skillName);
    const { metrics, learning_data } = meta;

    metrics.total_executions++;
    metrics.avg_execution_time = (
      (metrics.avg_execution_time * (metrics.total_executions - 1) + result.execution_time) /
      metrics.total_executions
    );

    if (result.success) {
      metrics.acceptance_count++;
      if (result.feedback) {
        learning_data.successful_examples.push({
          timestamp: new Date().toISOString(),
          input: result.input,
          output: result.output,
          feedback: result.feedback
        });
      }
    } else {
      metrics.rejection_count++;
      if (result.feedback) {
        learning_data.failed_examples.push({
          timestamp: new Date().toISOString(),
          input: result.input,
          output: result.output,
          reason: result.feedback
        });
      }
    }

    metrics.success_rate = metrics.acceptance_count / metrics.total_executions;
    metrics.user_feedback = this.calculateFeedbackScore(learning_data);

    await this.saveSkillMeta(skillName, meta);
    return meta;
  }

  /**
   * Analyze performance and suggest improvements
   */
  async analyze(skillName) {
    const meta = await this.getSkillMeta(skillName);
    const { metrics, learning_data, patterns } = meta;

    const analysis = {
      ready_to_evolve: metrics.total_executions >= this.config.minSamplesBeforeEvolution,
      current_performance: {
        success_rate: metrics.success_rate,
        avg_time: metrics.avg_execution_time,
        feedback_score: metrics.user_feedback
      },
      patterns: this.discoverPatterns(learning_data),
      improvement_opportunities: []
    };

    // Analyze failures
    if (learning_data.failed_examples.length > 0) {
      const failureReasons = this.groupBy(learning_data.failed_examples, 'reason');
      analysis.improvement_opportunities.push({
        type: 'fix_failure_pattern',
        priority: 'high',
        description: `Address common failure: ${Object.keys(failureReasons)[0]}`
      });
    }

    // Analyze successful patterns
    if (learning_data.successful_examples.length > 5) {
      analysis.improvement_opportunities.push({
        type: 'reinforce_success_pattern',
        priority: 'medium',
        description: 'Incorporate patterns from top-performing examples'
      });
    }

    return analysis;
  }

  /**
   * Generate evolved variants of a skill
   */
  async generateVariants(skillName, options = {}) {
    const meta = await this.getSkillMeta(skillName);
    const skillPath = path.join(this.skillsDir, skillName);
    const skillFile = path.join(skillPath, 'skill.md');
    const currentPrompt = await fs.readFile(skillFile, 'utf8');

    const analysis = await this.analyze(skillName);
    const variants = [];

    // Variant 1: Pattern reinforcement
    if (analysis.patterns.successful_patterns?.length > 0) {
      variants.push({
        version: this.getNextVersion(meta.version),
        type: 'prompt_enhancement',
        changes: `Add learned patterns: ${analysis.patterns.successful_patterns.join(', ')}`,
        prompt: this.enhancePrompt(currentPrompt, analysis.patterns)
      });
    }

    // Variant 2: Failure mitigation
    if (analysis.patterns.failure_patterns?.length > 0) {
      variants.push({
        version: this.getNextVersion(this.getNextVersion(meta.version)),
        type: 'failure_fix',
        changes: `Address failures: ${analysis.patterns.failure_patterns.join(', ')}`,
        prompt: this.fixPromptFailures(currentPrompt, analysis.patterns.failure_patterns)
      });
    }

    // Variant 3: Style optimization
    variants.push({
      version: this.getNextVersion(this.getNextVersion(this.getNextVersion(meta.version))),
      type: 'style_optimization',
      changes: 'Optimize for clarity and conciseness',
      prompt: this.optimizePromptStyle(currentPrompt)
    });

    return variants.slice(0, this.config.maxVariants);
  }

  /**
   * Deploy a new variant
   */
  async deploy(skillName, variant, testResults = null) {
    const meta = await this.getSkillMeta(skillName);
    const skillPath = path.join(this.skillsDir, skillName);

    // Backup current version
    const variantsDir = path.join(skillPath, 'variants', meta.version);
    await fs.mkdir(variantsDir, { recursive: true });
    await fs.copyFile(
      path.join(skillPath, 'skill.md'),
      path.join(variantsDir, 'skill.md')
    );

    // If test results provided and show improvement, deploy
    if (testResults && testResults.improvement >= this.config.minImprovementThreshold) {
      await fs.writeFile(path.join(skillPath, 'skill.md'), variant.prompt);

      const evolutionRecord = {
        version: variant.version,
        from_version: meta.version,
        change_type: variant.type,
        changes: variant.changes,
        improvement: testResults.improvement,
        timestamp: new Date().toISOString(),
        test_metrics: testResults.metrics
      };

      meta.evolution_history.push(evolutionRecord);
      meta.version = variant.version;
      meta.last_evolved_at = new Date().toISOString();

      await this.saveSkillMeta(skillName, meta);
      console.log(`✓ Deployed ${skillName} v${variant.version} (${testResults.improvement > 0 ? '+' : ''}${(testResults.improvement * 100).toFixed(1)}% improvement)`);
      return true;
    } else if (this.config.requireApproval) {
      console.log(`⚠ Variant ${variant.version} ready for review. Expected improvement: ${testResults ? (testResults.improvement * 100).toFixed(1) + '%' : 'unknown'}`);
      console.log(`To deploy: /evolve deploy ${skillName} --variant=${variant.version} --confirm`);
      return false;
    }

    return false;
  }

  /**
   * Rollback to a previous version
   */
  async rollback(skillName, targetVersion) {
    const meta = await this.getSkillMeta(skillName);
    const skillPath = path.join(this.skillsDir, skillName);
    const variantPath = path.join(skillPath, 'variants', targetVersion, 'skill.md');

    try {
      const backupContent = await fs.readFile(variantPath, 'utf8');
      await fs.writeFile(path.join(skillPath, 'skill.md'), backupContent);

      const rollbackRecord = {
        version: `${meta.version}-rollback`,
        from_version: meta.version,
        to_version: targetVersion,
        change_type: 'rollback',
        timestamp: new Date().toISOString(),
        reason: 'Performance degradation or user request'
      };

      meta.evolution_history.push(rollbackRecord);
      meta.version = targetVersion;
      await this.saveSkillMeta(skillName, meta);

      console.log(`✓ Rolled back ${skillName} to v${targetVersion}`);
      return true;
    } catch (error) {
      console.error(`✗ Rollback failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Get skill metadata
   */
  async getSkillMeta(skillName) {
    const metaPath = path.join(this.skillsDir, skillName, 'meta.json');
    const content = await fs.readFile(metaPath, 'utf8');
    return JSON.parse(content);
  }

  /**
   * Save skill metadata
   */
  async saveSkillMeta(skillName, meta) {
    const metaPath = path.join(this.skillsDir, skillName, 'meta.json');
    await fs.writeFile(metaPath, JSON.stringify(meta, null, 2));
  }

  // Helper methods

  getEmptyMetrics() {
    return {
      success_rate: 0,
      avg_execution_time: 0,
      user_feedback: 0,
      total_executions: 0,
      error_rate: 0,
      acceptance_count: 0,
      rejection_count: 0,
      edit_count: 0
    };
  }

  calculateFeedbackScore(learningData) {
    if (learningData.successful_examples.length === 0) return 0;
    return learningData.successful_examples.length /
      (learningData.successful_examples.length + learningData.failed_examples.length);
  }

  discoverPatterns(learningData) {
    const patterns = {
      successful_patterns: [],
      failure_patterns: []
    };

    // Simple pattern discovery - can be enhanced with more sophisticated analysis
    learningData.failed_examples.forEach(ex => {
      if (!patterns.failure_patterns.includes(ex.reason)) {
        patterns.failure_patterns.push(ex.reason);
      }
    });

    return patterns;
  }

  groupBy(array, key) {
    return array.reduce((result, item) => {
      (result[item[key]] = result[item[key]] || []).push(item);
      return result;
    }, {});
  }

  getNextVersion(currentVersion) {
    const [major, minor, patch] = currentVersion.split('.').map(Number);
    return `${major}.${minor}.${patch + 1}`;
  }

  enhancePrompt(prompt, patterns) {
    const learnedSection = `\n## Learned Patterns (Auto-Generated)\n${patterns.successful_patterns.map(p => `- ${p}`).join('\n')}\n`;
    return prompt.replace('## Usage', learnedSection + '\n## Usage');
  }

  fixPromptFailures(prompt, failurePatterns) {
    const avoidSection = `\n## Common Mistakes to Avoid\n${failurePatterns.map(p => `- Do not: ${p}`).join('\n')}\n`;
    return prompt.replace('## Usage', avoidSection + '\n## Usage');
  }

  optimizePromptStyle(prompt) {
    // Remove redundancy while preserving meaning
    return prompt
      .split('\n')
      .filter((line, i, arr) => {
        // Remove consecutive duplicate lines
        return line !== arr[i - 1];
      })
      .join('\n');
  }
}

// Export for use as a module
module.exports = EvolutionEngine;

// CLI interface
if (require.main === module) {
  const engine = new EvolutionEngine();

  const command = process.argv[2];
  const skillName = process.argv[3];

  (async () => {
    switch (command) {
      case 'init':
        await engine.initSkill(skillName);
        break;
      case 'analyze':
        const analysis = await engine.analyze(skillName);
        console.log(JSON.stringify(analysis, null, 2));
        break;
      case 'generate':
        const variants = await engine.generateVariants(skillName);
        console.log(JSON.stringify(variants, null, 2));
        break;
      default:
        console.log('Usage: node evolution-engine.js [init|analyze|generate] <skill-name>');
    }
  })();
}
