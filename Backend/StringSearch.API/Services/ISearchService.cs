using StringSearch.API.DTOs;

namespace StringSearch.API.Services;

public interface ISearchService
{
    SearchResult Search(SearchCommand command);
    MultiFileSearchResult SearchMultipleFiles(MultiFileSearchCommand command);
    List<SearchResult> SearchAllAlgorithms(string text, string pattern);
    List<AlgorithmInfo> GetAlgorithmsInfo();
}
