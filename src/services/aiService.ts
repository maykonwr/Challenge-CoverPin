interface LeadAnalysis {
  score: number;
  insights: string[];
  recommendations: string[];
  conversionProbability: number;
  riskFactors: string[];
  nextActions: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface PipelineAnalysis {
  totalValue: number;
  conversionRate: number;
  averageScore: number;
  topPerformingSources: string[];
  bottlenecks: string[];
  forecasts: {
    nextMonth: number;
    nextQuarter: number;
  };
  recommendations: string[];
}

interface AIInsight {
  id: string;
  leadId?: string;
  type: 'suggestion' | 'warning' | 'opportunity' | 'forecast';
  title: string;
  description: string;
  confidence: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actionRequired: boolean;
  createdAt: string;
}

class AIService {
  private sourcePerformanceCache: any[] = [];
  private lastCacheUpdate = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Main AI analysis for individual leads
  analyzeLead(lead: any, allLeads: any[] = []): LeadAnalysis {
    const insights: string[] = [];
    const recommendations: string[] = [];
    const riskFactors: string[] = [];
    const nextActions: string[] = [];

    // Score Analysis with AI logic
    const scoreAnalysis = this.analyzeLeadScore(lead);
    insights.push(...scoreAnalysis.insights);
    recommendations.push(...scoreAnalysis.recommendations);
    if (scoreAnalysis.riskFactors) riskFactors.push(...scoreAnalysis.riskFactors);

    // Value Analysis
    const valueAnalysis = this.analyzeLeadValue(lead, allLeads);
    insights.push(...valueAnalysis.insights);
    recommendations.push(...valueAnalysis.recommendations);
    if (valueAnalysis.riskFactors) riskFactors.push(...valueAnalysis.riskFactors);

    // Source Performance Analysis
    const sourceAnalysis = this.analyzeLeadSource(lead, allLeads);
    insights.push(...sourceAnalysis.insights);
    if (sourceAnalysis.riskFactors) riskFactors.push(...sourceAnalysis.riskFactors);

    // Temporal Analysis
    const temporalAnalysis = this.analyzeLeadTiming(lead);
    if (temporalAnalysis.riskFactors) riskFactors.push(...temporalAnalysis.riskFactors);
    nextActions.push(...temporalAnalysis.nextActions);

    // Status Flow Analysis
    const statusAnalysis = this.analyzeLeadStatus(lead);
    nextActions.push(...statusAnalysis.nextActions);
    recommendations.push(...statusAnalysis.recommendations);

    // Company Analysis
    const companyAnalysis = this.analyzeCompany(lead, allLeads);
    insights.push(...companyAnalysis.insights);

    // Calculate AI-driven conversion probability
    const conversionProbability = this.calculateConversionProbability(lead, allLeads);
    
    // Determine priority using AI logic
    const priority = this.determinePriority(lead, conversionProbability, riskFactors.length);

    return {
      score: Math.round(conversionProbability * 100),
      insights: insights.filter(Boolean),
      recommendations: recommendations.filter(Boolean),
      conversionProbability,
      riskFactors: riskFactors.filter(Boolean),
      nextActions: nextActions.filter(Boolean),
      priority
    };
  }

  // Comprehensive pipeline analysis
  analyzePipeline(leads: any[]): PipelineAnalysis {
    const activeLeads = leads.filter(l => !['won', 'lost'].includes(l.status));
    const wonLeads = leads.filter(l => l.status === 'won');
    const lostLeads = leads.filter(l => l.status === 'lost');
    
    const totalValue = activeLeads.reduce((sum, lead) => sum + lead.value, 0);
    const conversionRate = leads.length > 0 ? (wonLeads.length / leads.length) * 100 : 0;
    const averageScore = leads.length > 0 ? leads.reduce((sum, lead) => sum + lead.score, 0) / leads.length : 0;

    // Advanced source analysis
    const sourceStats = this.calculateSourcePerformance(leads);
    const topPerformingSources = sourceStats
      .sort((a, b) => b.conversionRate - a.conversionRate)
      .slice(0, 3)
      .map(s => s.name);

    // AI-powered bottleneck detection
    const bottlenecks = this.detectBottlenecks(leads);

    // AI forecasting
    const forecasts = this.generateForecasts(leads);

    // Strategic recommendations
    const recommendations = this.generatePipelineRecommendations(leads, sourceStats, bottlenecks);

    return {
      totalValue,
      conversionRate,
      averageScore,
      topPerformingSources,
      bottlenecks,
      forecasts,
      recommendations
    };
  }

  // Generate AI insights for dashboard
  generateInsights(leads: any[]): AIInsight[] {
    const insights: AIInsight[] = [];
    const now = new Date().toISOString();

    // Analyze each lead for specific insights
    leads.forEach(lead => {
      const analysis = this.analyzeLead(lead, leads);
      
      // High-value opportunity detection
      if (analysis.conversionProbability > 0.8 && lead.value > 25000) {
        insights.push({
          id: `insight-${Date.now()}-${lead.id}`,
          leadId: lead.id,
          type: 'opportunity',
          title: 'High-Value Conversion Opportunity',
          description: `${lead.name} from ${lead.company} shows ${Math.round(analysis.conversionProbability * 100)}% conversion probability with $${lead.value.toLocaleString()} potential value.`,
          confidence: analysis.conversionProbability,
          priority: 'urgent',
          actionRequired: true,
          createdAt: now
        });
      }

      // Risk detection
      if (analysis.riskFactors.length > 2) {
        insights.push({
          id: `insight-${Date.now()}-risk-${lead.id}`,
          leadId: lead.id,
          type: 'warning',
          title: 'Multiple Risk Factors Detected',
          description: `${lead.name} has ${analysis.riskFactors.length} risk factors that may impact conversion.`,
          confidence: 0.85,
          priority: 'high',
          actionRequired: true,
          createdAt: now
        });
      }

      // Stagnation detection
      const daysSinceActivity = this.getDaysSince(lead.lastActivity || lead.createdAt);
      if (daysSinceActivity > 7 && ['contacted', 'qualified'].includes(lead.status)) {
        insights.push({
          id: `insight-${Date.now()}-stagnant-${lead.id}`,
          leadId: lead.id,
          type: 'suggestion',
          title: 'Lead Requires Immediate Attention',
          description: `${lead.name} has been inactive for ${daysSinceActivity} days. Immediate follow-up recommended.`,
          confidence: 0.9,
          priority: 'high',
          actionRequired: true,
          createdAt: now
        });
      }
    });

    // Pipeline-level insights
    const pipelineAnalysis = this.analyzePipeline(leads);
    
    // Conversion rate insights
    if (pipelineAnalysis.conversionRate < 15) {
      insights.push({
        id: `insight-${Date.now()}-conversion`,
        type: 'warning',
        title: 'Below Average Conversion Rate',
        description: `Current conversion rate of ${pipelineAnalysis.conversionRate.toFixed(1)}% is below industry average. Consider reviewing qualification process.`,
        confidence: 0.8,
        priority: 'medium',
        actionRequired: true,
        createdAt: now
      });
    }

    // Source performance insights
    const poorSources = this.calculateSourcePerformance(leads)
      .filter(s => s.conversionRate < 10 && s.leads > 5);
    
    if (poorSources.length > 0) {
      insights.push({
        id: `insight-${Date.now()}-sources`,
        type: 'suggestion',
        title: 'Underperforming Lead Sources Identified',
        description: `${poorSources.map(s => s.name).join(', ')} showing low conversion rates. Consider optimizing or reallocating resources.`,
        confidence: 0.75,
        priority: 'medium',
        actionRequired: false,
        createdAt: now
      });
    }

    return insights.slice(0, 10); // Return top 10 insights
  }

  // AI-powered lead scoring
  private analyzeLeadScore(lead: any) {
    const insights: string[] = [];
    const recommendations: string[] = [];
    const riskFactors: string[] = [];

    if (lead.score >= 85) {
      insights.push(`Exceptional lead quality with score ${lead.score}/100`);
      recommendations.push('Immediate executive engagement recommended');
    } else if (lead.score >= 70) {
      insights.push(`High-quality lead with score ${lead.score}/100`);
      recommendations.push('Priority contact within 24 hours');
    } else if (lead.score >= 50) {
      insights.push(`Moderate potential lead (score: ${lead.score}/100)`);
      recommendations.push('Schedule discovery call to assess fit');
    } else {
      insights.push(`Low-scoring lead (${lead.score}/100) requires nurturing`);
      recommendations.push('Add to automated nurturing sequence');
      riskFactors.push('Low lead score indicates poor qualification');
    }

    return { insights, recommendations, riskFactors };
  }

  private analyzeLeadValue(lead: any, allLeads: any[]) {
    const insights: string[] = [];
    const recommendations: string[] = [];
    const riskFactors: string[] = [];

    const avgValue = allLeads.length > 0 ? 
      allLeads.reduce((sum, l) => sum + l.value, 0) / allLeads.length : 0;

    if (lead.value > 50000) {
      insights.push(`Enterprise-level opportunity: $${lead.value.toLocaleString()}`);
      recommendations.push('Assign senior sales executive and involve C-level stakeholders');
    } else if (lead.value > avgValue * 1.5) {
      insights.push(`Above-average deal value: $${lead.value.toLocaleString()}`);
      recommendations.push('Prioritize in sales pipeline');
    } else if (lead.value < avgValue * 0.5 && avgValue > 0) {
      riskFactors.push('Below-average deal value may indicate budget constraints');
    }

    return { insights, recommendations, riskFactors };
  }

  private analyzeLeadSource(lead: any, allLeads: any[]) {
    const insights: string[] = [];
    const riskFactors: string[] = [];

    const sourcePerf = this.calculateSourcePerformance(allLeads);
    const sourceData = sourcePerf.find(s => s.name === lead.source);
    
    if (sourceData) {
      if (sourceData.conversionRate > 30) {
        insights.push(`High-performing source: ${lead.source} (${sourceData.conversionRate.toFixed(1)}% conversion rate)`);
      } else if (sourceData.conversionRate < 10) {
        riskFactors.push(`Low-converting source: ${lead.source} (${sourceData.conversionRate.toFixed(1)}% conversion rate)`);
      }
    }

    return { insights, riskFactors };
  }

  private analyzeLeadTiming(lead: any) {
    const riskFactors: string[] = [];
    const nextActions: string[] = [];

    const daysSinceCreated = this.getDaysSince(lead.createdAt);
    const daysSinceActivity = this.getDaysSince(lead.lastActivity || lead.createdAt);

    if (daysSinceActivity > 14) {
      riskFactors.push('No activity for over 2 weeks - high risk of going cold');
      nextActions.push('Immediate re-engagement required');
    } else if (daysSinceActivity > 7) {
      riskFactors.push('Extended period without contact');
      nextActions.push('Schedule follow-up within 24 hours');
    } else if (daysSinceActivity < 1 && lead.status !== 'new') {
      nextActions.push('Maintain momentum with timely follow-up');
    }

    return { riskFactors, nextActions };
  }

  private analyzeLeadStatus(lead: any) {
    const nextActions: string[] = [];
    const recommendations: string[] = [];

    const daysSinceCreated = this.getDaysSince(lead.createdAt);

    switch (lead.status) {
      case 'new':
        if (daysSinceCreated > 2) {
          nextActions.push('Initial contact overdue - reach out immediately');
        } else {
          nextActions.push('Schedule initial discovery call');
        }
        break;
      case 'contacted':
        nextActions.push('Follow up on initial conversation');
        recommendations.push('Send relevant case studies or product information');
        break;
      case 'qualified':
        nextActions.push('Prepare and send customized proposal');
        recommendations.push('Schedule product demonstration');
        break;
      case 'proposal':
        if (daysSinceCreated > 14) {
          nextActions.push('Urgent: Follow up on pending proposal');
        } else {
          nextActions.push('Check proposal status and address concerns');
        }
        break;
    }

    return { nextActions, recommendations };
  }

  private analyzeCompany(lead: any, allLeads: any[]) {
    const insights: string[] = [];
    
    const companyLeads = allLeads.filter(l => l.company === lead.company);
    if (companyLeads.length > 1) {
      const wonFromCompany = companyLeads.filter(l => l.status === 'won').length;
      if (wonFromCompany > 0) {
        insights.push(`Existing customer: ${wonFromCompany} previous wins from ${lead.company}`);
      } else {
        insights.push(`Multiple leads from ${lead.company} - coordinate outreach efforts`);
      }
    }

    return { insights };
  }

  private calculateConversionProbability(lead: any, allLeads: any[]): number {
    let probability = lead.score / 100;

    // Source factor
    const sourcePerf = this.calculateSourcePerformance(allLeads);
    const sourceData = sourcePerf.find(s => s.name === lead.source);
    if (sourceData) {
      probability = (probability + sourceData.conversionRate / 100) / 2;
    }

    // Value factor
    const avgValue = allLeads.length > 0 ? 
      allLeads.reduce((sum, l) => sum + l.value, 0) / allLeads.length : 0;
    if (lead.value > avgValue * 1.5) probability += 0.1;
    if (lead.value < avgValue * 0.5) probability -= 0.1;

    // Timing factor
    const daysSinceActivity = this.getDaysSince(lead.lastActivity || lead.createdAt);
    if (daysSinceActivity > 14) probability -= 0.3;
    if (daysSinceActivity > 7) probability -= 0.15;
    if (daysSinceActivity < 3) probability += 0.1;

    // Status factor
    const statusMultipliers = {
      'new': 0.4,
      'contacted': 0.6,
      'qualified': 0.8,
      'proposal': 0.85,
      'won': 1.0,
      'lost': 0.0
    };
    probability *= statusMultipliers[lead.status as keyof typeof statusMultipliers] || 0.4;

    return Math.max(0.05, Math.min(0.95, probability));
  }

  private determinePriority(lead: any, conversionProbability: number, riskCount: number): 'low' | 'medium' | 'high' | 'urgent' {
    if (conversionProbability > 0.8 && lead.value > 25000) return 'urgent';
    if (conversionProbability > 0.7 || (lead.value > 15000 && conversionProbability > 0.5)) return 'high';
    if (riskCount > 2 || conversionProbability < 0.3) return 'low';
    return 'medium';
  }

  private calculateSourcePerformance(leads: any[]) {
    const sources = [...new Set(leads.map(l => l.source))];
    return sources.map(source => {
      const sourceLeads = leads.filter(l => l.source === source);
      const wonLeads = sourceLeads.filter(l => l.status === 'won');
      return {
        name: source,
        leads: sourceLeads.length,
        won: wonLeads.length,
        conversionRate: sourceLeads.length > 0 ? (wonLeads.length / sourceLeads.length) * 100 : 0,
        totalValue: wonLeads.reduce((sum, l) => sum + l.value, 0)
      };
    });
  }

  private detectBottlenecks(leads: any[]): string[] {
    const bottlenecks: string[] = [];
    const statusCounts = this.getStatusCounts(leads);

    if (statusCounts.new > statusCounts.contacted * 2) {
      bottlenecks.push('High volume of uncontacted leads');
    }
    if (statusCounts.contacted > statusCounts.qualified * 3) {
      bottlenecks.push('Low qualification rate from contacted leads');
    }
    if (statusCounts.qualified > statusCounts.proposal * 2) {
      bottlenecks.push('Qualified leads not receiving proposals');
    }
    if (statusCounts.proposal > 0 && statusCounts.won === 0) {
      bottlenecks.push('Proposals not converting to wins');
    }

    return bottlenecks;
  }

  private generateForecasts(leads: any[]) {
    const activeLeads = leads.filter(l => !['won', 'lost'].includes(l.status));
    const avgConversionRate = this.calculateAverageConversionRate(leads);
    
    const totalPipelineValue = activeLeads.reduce((sum, lead) => {
      const analysis = this.analyzeLead(lead, leads);
      return sum + (lead.value * analysis.conversionProbability);
    }, 0);

    return {
      nextMonth: Math.round(totalPipelineValue * 0.3),
      nextQuarter: Math.round(totalPipelineValue * 0.7)
    };
  }

  private generatePipelineRecommendations(leads: any[], sourceStats: any[], bottlenecks: string[]): string[] {
    const recommendations: string[] = [];

    // Source optimization
    const topSource = sourceStats.sort((a, b) => b.conversionRate - a.conversionRate)[0];
    if (topSource) {
      recommendations.push(`Increase investment in ${topSource.name} - highest conversion rate at ${topSource.conversionRate.toFixed(1)}%`);
    }

    // Bottleneck solutions
    if (bottlenecks.includes('High volume of uncontacted leads')) {
      recommendations.push('Implement automated lead routing and increase sales team capacity');
    }
    if (bottlenecks.includes('Low qualification rate from contacted leads')) {
      recommendations.push('Review and improve lead qualification criteria and process');
    }

    // Performance improvements
    const avgScore = leads.reduce((sum, l) => sum + l.score, 0) / leads.length;
    if (avgScore < 60) {
      recommendations.push('Improve lead quality by refining targeting criteria');
    }

    return recommendations;
  }

  private getStatusCounts(leads: any[]) {
    return leads.reduce((counts, lead) => {
      counts[lead.status] = (counts[lead.status] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
  }

  private calculateAverageConversionRate(leads: any[]): number {
    const wonLeads = leads.filter(l => l.status === 'won').length;
    return leads.length > 0 ? wonLeads / leads.length : 0;
  }

  private getDaysSince(dateString: string): number {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Chat AI functionality
  generateAIResponse(message: string, leads: any[]): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('analyze') || lowerMessage.includes('analysis')) {
      return this.generateAnalysisResponse(leads);
    }
    
    if (lowerMessage.includes('recommend') || lowerMessage.includes('suggestion')) {
      return this.generateRecommendationResponse(leads);
    }
    
    if (lowerMessage.includes('forecast') || lowerMessage.includes('predict')) {
      return this.generateForecastResponse(leads);
    }
    
    if (lowerMessage.includes('risk') || lowerMessage.includes('problem')) {
      return this.generateRiskResponse(leads);
    }
    
    if (lowerMessage.includes('performance') || lowerMessage.includes('metric')) {
      return this.generatePerformanceResponse(leads);
    }

    // Default intelligent response
    return this.generateDefaultResponse(leads);
  }

  private generateAnalysisResponse(leads: any[]): string {
    const analysis = this.analyzePipeline(leads);
    const highValueLeads = leads.filter(l => l.value > 25000 && !['won', 'lost'].includes(l.status));
    
    return `Based on my analysis of your ${leads.length} leads:

📊 **Pipeline Health**: ${analysis.conversionRate.toFixed(1)}% conversion rate with $${analysis.totalValue.toLocaleString()} in active pipeline value.

🎯 **High-Priority Opportunities**: ${highValueLeads.length} high-value leads requiring immediate attention.

📈 **Top Performing Sources**: ${analysis.topPerformingSources.slice(0, 2).join(' and ')} are your best lead sources.

⚠️ **Key Issues**: ${analysis.bottlenecks.length > 0 ? analysis.bottlenecks[0] : 'No major bottlenecks detected'}.

Would you like me to dive deeper into any specific area?`;
  }

  private generateRecommendationResponse(leads: any[]): string {
    const urgentLeads = leads.filter(l => {
      const analysis = this.analyzeLead(l, leads);
      return analysis.priority === 'urgent';
    });

    const staleLeads = leads.filter(l => {
      const daysSince = this.getDaysSince(l.lastActivity || l.createdAt);
      return daysSince > 7 && !['won', 'lost'].includes(l.status);
    });

    return `Here are my top recommendations:

🚨 **Immediate Actions**:
${urgentLeads.length > 0 ? `• Contact ${urgentLeads[0].name} from ${urgentLeads[0].company} - high conversion probability with $${urgentLeads[0].value.toLocaleString()} value` : '• No urgent actions required'}

📞 **Follow-up Required**:
${staleLeads.length > 0 ? `• ${staleLeads.length} leads need follow-up (inactive >7 days)` : '• All leads have recent activity'}

💡 **Strategic Focus**:
• Prioritize ${this.calculateSourcePerformance(leads).sort((a, b) => b.conversionRate - a.conversionRate)[0]?.name || 'referral'} leads for best ROI
• Review qualification process to improve conversion rates

Would you like specific action plans for any of these recommendations?`;
  }

  private generateForecastResponse(leads: any[]): string {
    const forecasts = this.generateForecasts(leads);
    const analysis = this.analyzePipeline(leads);
    
    return `📈 **Revenue Forecast**:

**Next 30 Days**: $${forecasts.nextMonth.toLocaleString()}
**Next Quarter**: $${forecasts.nextQuarter.toLocaleString()}

**Forecast Confidence**: Based on current pipeline health and historical conversion patterns.

**Key Factors**:
• Current conversion rate: ${analysis.conversionRate.toFixed(1)}%
• Active pipeline value: $${analysis.totalValue.toLocaleString()}
• Average lead score: ${analysis.averageScore.toFixed(0)}/100

**Risks to Forecast**: ${analysis.bottlenecks.length > 0 ? analysis.bottlenecks[0] : 'No significant risks identified'}

These projections assume current performance trends continue. Would you like me to model different scenarios?`;
  }

  private generateRiskResponse(leads: any[]): string {
    const riskyLeads = leads.filter(l => {
      const analysis = this.analyzeLead(l, leads);
      return analysis.riskFactors.length > 1;
    });

    const staleLeads = leads.filter(l => {
      const daysSince = this.getDaysSince(l.lastActivity || l.createdAt);
      return daysSince > 14 && !['won', 'lost'].includes(l.status);
    });

    return `⚠️ **Risk Assessment**:

**High-Risk Leads**: ${riskyLeads.length} leads with multiple risk factors
${riskyLeads.slice(0, 2).map(l => `• ${l.name} (${l.company}) - requires immediate attention`).join('\n')}

**Stale Pipeline**: ${staleLeads.length} leads inactive for 2+ weeks
**Potential Lost Revenue**: $${staleLeads.reduce((sum, l) => sum + l.value, 0).toLocaleString()}

**Mitigation Strategies**:
• Implement automated follow-up sequences
• Review and update lead qualification criteria  
• Increase touchpoint frequency for high-value prospects

Would you like me to create a recovery plan for at-risk leads?`;
  }

  private generatePerformanceResponse(leads: any[]): string {
    const analysis = this.analyzePipeline(leads);
    const sourceStats = this.calculateSourcePerformance(leads);
    
    return `📊 **Performance Metrics**:

**Overall Performance**:
• Conversion Rate: ${analysis.conversionRate.toFixed(1)}% ${analysis.conversionRate > 15 ? '✅' : '⚠️'}
• Average Lead Score: ${analysis.averageScore.toFixed(0)}/100
• Pipeline Value: $${analysis.totalValue.toLocaleString()}

**Source Performance**:
${sourceStats.slice(0, 3).map(s => `• ${s.name}: ${s.conversionRate.toFixed(1)}% conversion (${s.leads} leads)`).join('\n')}

**Benchmarks**:
• Industry average conversion: 15-20%
• Your performance: ${analysis.conversionRate > 20 ? 'Above average 🎉' : analysis.conversionRate > 15 ? 'Average 👍' : 'Below average - needs improvement 📈'}

**Improvement Areas**: ${analysis.recommendations.slice(0, 2).join(', ')}

Need help optimizing any specific metrics?`;
  }

  private generateDefaultResponse(leads: any[]): string {
    const insights = this.generateInsights(leads);
    const urgentInsight = insights.find(i => i.priority === 'urgent');
    
    if (urgentInsight) {
      return `🎯 **Priority Alert**: ${urgentInsight.title}

${urgentInsight.description}

I can help you with lead analysis, performance optimization, forecasting, and strategic recommendations. What would you like to explore?

**Quick Commands**:
• "Analyze my pipeline" - Complete pipeline analysis
• "Show me risks" - Identify at-risk leads  
• "What should I do next?" - Priority action items
• "Forecast revenue" - Revenue projections`;
    }

    return `👋 I'm your AI sales assistant! I've analyzed your ${leads.length} leads and I'm ready to help optimize your sales performance.

**Current Status**:
• ${leads.filter(l => !['won', 'lost'].includes(l.status)).length} active leads worth $${leads.filter(l => !['won', 'lost'].includes(l.status)).reduce((sum, l) => sum + l.value, 0).toLocaleString()}
• ${this.analyzePipeline(leads).conversionRate.toFixed(1)}% conversion rate

**I can help you**:
• Analyze lead quality and conversion probability
• Identify high-priority opportunities  
• Forecast revenue and pipeline health
• Optimize your sales process

What would you like to know about your leads?`;
  }
}

export const aiService = new AIService();
export default aiService;