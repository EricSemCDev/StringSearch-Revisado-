using StringSearch.API.DTOs;
using StringSearch.API.Strategies;

namespace StringSearch.API.Services;

public class SearchService : ISearchService
{
    private readonly IReadOnlyDictionary<string, ISearchStrategy> _strategies;

    public SearchService(IEnumerable<ISearchStrategy> strategies)
    {
        _strategies = strategies.ToDictionary(s => s.AlgorithmId, StringComparer.OrdinalIgnoreCase);
    }

    public SearchResult Search(SearchCommand command)
    {
        var strategy = ResolveStrategy(command.Algorithm);
        return strategy.Execute(command.Text, command.Pattern);
    }

    public MultiFileSearchResult SearchMultipleFiles(MultiFileSearchCommand command)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();

        var fileResults = command.Files
            .Select(file =>
            {
                var result = Search(new SearchCommand(file.Content, command.Pattern, command.Algorithm));
                return new FileSearchResult(file.FileName, result);
            })
            .ToList();

        sw.Stop();

        return new MultiFileSearchResult(
            FileResults: fileResults,
            Algorithm: command.Algorithm,
            TotalExecutionTimeMs: sw.ElapsedMilliseconds
        );
    }

    public List<SearchResult> SearchAllAlgorithms(string text, string pattern)
    {
        return _strategies.Values
            .Select(strategy => strategy.Execute(text, pattern))
            .ToList();
    }

    public List<AlgorithmInfo> GetAlgorithmsInfo()
    {
        return _strategies.Values
            .Select(strategy => strategy.GetInfo())
            .ToList();
    }

    private ISearchStrategy ResolveStrategy(string algorithmId) =>
        _strategies.TryGetValue(algorithmId, out var strategy)
            ? strategy
            : throw new ArgumentException(
                $"Algoritmo '{algorithmId}' não reconhecido. " +
                $"Disponíveis: {string.Join(", ", _strategies.Keys)}.");
}
